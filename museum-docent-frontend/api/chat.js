// museum-docent-frontend/api/chat.js
// Vercel Node Serverless Function (CommonJS 버전)

const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // Vercel 환경변수에서 불러옴
});

// 텍스트에서 URL 하나 추출
function extractUrl(text = "") {
  const match = text.match(/https?:\/\/\S+/);
  return match ? match[0] : null;
}

// URL에서 텍스트 추출 (HTML → 평문)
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

  if (contentType.includes("application/json")) {
    const json = await res.json();
    return JSON.stringify(json).slice(0, 4000);
  }

  const html = await res.text();

  const withoutScripts = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");

  const text = withoutScripts.replace(/<[^>]+>/g, " ");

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

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ success: false, message: "POST만 지원합니다." });
    return;
  }

  try {
    const body = req.body || {};
    const messages = body.messages || [];
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const userText = lastUser ? lastUser.content || "" : "";

    let finalUserContent = userText;
    const url = extractUrl(userText);

    if (url) {
      try {
        const pageText = await fetchUrlText(url);

        if (pageText && pageText.length > 0) {
          finalUserContent = `
사용자가 QR 코드로 스캔한 URL은 다음과 같아:
${url}

아래는 그 페이지에서 가져온 텍스트 일부야.
이 내용에서 알 수 있는 사실만 사용해서, 박물관 도슨트처럼 한국어로 쉽게 설명해 줘.

[페이지 내용 시작]
${pageText}
[페이지 내용 끝]
          `.trim();
        } else {
          finalUserContent = `
사용자가 다음 URL을 보냈지만, 서버에서 의미 있는 텍스트를 거의 가져오지 못했어:
${url}

"해당 페이지의 내용을 불러오지 못해 설명할 수 없습니다.
페이지의 글 내용을 복사해서 보내 주시면 더 정확하게 안내해 드릴 수 있습니다."
라고만 한국어로 정중하게 안내해 줘.
          `.trim();
        }
      } catch (err) {
        console.error("URL 가져오기 오류:", err);
        finalUserContent = `
사용자가 다음 URL을 보냈지만, 서버에서 페이지 내용을 가져오는 데 실패했어:
${url}

"해당 페이지의 내용을 불러오지 못해 설명할 수 없습니다.
페이지의 글 내용을 복사해서 보내 주시면 더 정확하게 안내해 드릴 수 있습니다."
라고만 한국어로 정중하게 안내해 줘.
        `.trim();
      }
    }

    const response = await client.responses.create({
      model: "gpt-4o-mini",
      input: [
        { role: "system", content: systemPrompt },
        { role: "user", content: finalUserContent },
      ],
    });

    const answer = response.output_text;

    res.status(200).json({
      success: true,
      response: answer,
    });
  } catch (error) {
    console.error("OpenAI 오류:", error);
    res.status(500).json({
      success: false,
      message: "AI 응답 중 오류 발생",
      error: error.message,
    });
  }
};
