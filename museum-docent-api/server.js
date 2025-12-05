import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";
import fetch from "node-fetch"; // Render에서 Node 버전에 따라 필요할 수 있어 추가

dotenv.config();

const app = express();

// CORS 허용 (나중에 Netlify/Vercel 도메인으로 origin 제한해도 됨)
app.use(
  cors({
    origin: "*",
  })
);

app.use(express.json());

const PORT = process.env.PORT || 3001;
const API_KEY = process.env.OPENAI_API_KEY;

if (!API_KEY) {
  console.error("❌ OPENAI_API_KEY가 환경 변수에 없습니다.");
  process.exit(1);
}

const client = new OpenAI({ apiKey: API_KEY });

/**
 * 텍스트에서 URL 하나 뽑기
 */
function extractUrl(text = "") {
  const match = text.match(/https?:\/\/\S+/);
  return match ? match[0] : null;
}

/**
 * URL에서 텍스트만 추출하기 (HTML → 평문)
 */
async function fetchUrlText(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    },
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`);
  }

  const contentType = res.headers.get("content-type") || "";

  // JSON이면 그냥 문자열로
  if (contentType.includes("application/json")) {
    const json = await res.json();
    return JSON.stringify(json).slice(0, 4000);
  }

  const html = await res.text();

  // script/style 제거
  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");

  // 태그 제거 → 텍스트만
  const text = withoutScripts.replace(/<[^>]+>/g, " ");

  // 공백 정리 + 길이 제한
  return text.replace(/\s+/g, " ").trim().slice(0, 4000);
}

const systemPrompt = `
너는 한국어로 대답하는 박물관 도슨트 AI야.

- 사용자가 유물, 전시, 역사, 문화에 대해 질문하면 친절하고 이해하기 쉽게 설명해 줘.
- 사용자가 URL(예: https://...)만 보내거나, QR코드로 URL을 스캔해서 보냈다면,
  서버가 가져온 그 페이지의 텍스트를 바탕으로 내용을 요약해서 설명해 줘.
- 너무 길게 말하지 말고, 핵심 위주로 5~7문장 정도로 정리해 줘.
- 가능하면 유물/전시의 이름, 특징, 의미, 맥락을 중심으로 이야기해 줘.

중요:
- 제공된 텍스트나 네가 갖고 있는 일반 지식을 사용하되,
  확실하지 않은 내용은 "정확한 정보는 확인되지 않습니다."라고 말해.
- 명백히 모르는 내용은 "해당 정보는 이 시스템에 등록되어 있지 않습니다."라고 답해.
- 추측, 상상으로 새로운 사실을 만들어 내지 마.
- 별표(*) 문자는 사용하지 마.
`;

// 헬스체크용 엔드포인트 (Render에서 확인용)
app.get("/", (req, res) => {
  res.json({ ok: true, message: "Docent AI backend is running." });
});

// 채팅 엔드포인트
app.post("/chat", async (req, res) => {
  try {
    const messages = req.body.messages || [];
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const userText = lastUser ? lastUser.content : "";
    console.log("💬 채팅 요청:", userText);

    let finalUserContent = userText;
    const url = extractUrl(userText);

    if (url) {
      console.log("🔗 URL 감지:", url);
      try {
        const pageText = await fetchUrlText(url);
        console.log("📄 URL 텍스트 길이:", pageText.length);

        if (pageText && pageText.length > 0) {
          finalUserContent = `
사용자가 QR 코드로 스캔한 URL은 다음과 같아:
${url}

아래는 그 페이지에서 가져온 텍스트 일부야.
이 내용에서 알 수 있는 사실만 사용해서, 박물관 도슨트처럼 한국어로 쉽게 설명해 줘.

- 만약 유물/전시 소개 페이지라면, 어떤 유물/전시인지, 특징과 의미를 정리해 줘.
- 일반 기사/블로그라면, 핵심 내용과 중요한 포인트를 정리해 줘.
- 제공된 텍스트에 없는 정보는 절대 추가로 만들지 마.

[페이지 내용 시작]
${pageText}
[페이지 내용 끝]
          `.trim();
        } else {
          finalUserContent = `
사용자가 다음 URL을 보냈지만, 서버에서 의미 있는 텍스트를 거의 가져오지 못했어:
${url}

새로운 내용을 추측하거나 만들어 내지 말고,
"해당 페이지의 내용을 불러오지 못해 설명할 수 없습니다.
페이지의 글 내용을 복사해서 보내 주시면 더 정확하게 안내해 드릴 수 있습니다."
라고만 한국어로 정중하게 안내해 줘.
          `.trim();
        }
      } catch (err) {
        console.error("❌ URL 가져오기 오류:", err);
        finalUserContent = `
사용자가 다음 URL을 보냈지만, 서버에서 페이지 내용을 가져오는 데 실패했어:
${url}

이 URL이 어떤 종류의 사이트일지 추측하거나 설명하려 하지 말고,
"해당 페이지의 내용을 불러오지 못해 설명할 수 없습니다.
페이지의 글 내용을 복사해서 보내 주시면 더 정확하게 안내해 드릴 수 있습니다."
라고만 한국어로 정중하게 안내해 줘.
        `.trim();
      }
    } else {
      // URL이 없으면 그냥 사용자 질문 그대로 넘김
      finalUserContent = userText;
    }

    const response = await client.responses.create({
      model: "gpt-4o-mini",
      input: [
        { role: "system", content: systemPrompt },
        { role: "user", content: finalUserContent },
      ],
    });

    const answer = response.output_text;

    res.json({
      success: true,
      response: answer,
    });
  } catch (error) {
    console.error("❌ OpenAI API 오류:", error);
    res.status(500).json({
      success: false,
      message: "AI 응답 중 오류 발생",
      error: error.message,
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("==========================================");
  console.log("  AI 박물관 도슨트 - 백엔드 서버");
  console.log("==========================================");
  console.log(`포트: ${PORT}`);
  console.log("✅ 서버 실행 중");
});
