document.addEventListener("DOMContentLoaded", () => {
  const messagesEl = document.getElementById("messages");
  const userInput = document.getElementById("userInput");
  const sendBtn = document.getElementById("sendBtn");

  // === 여기에 배포된 백엔드 주소를 넣어주세요 ===
  // 예: const API_BASE_URL = "https://museum-docent-api.onrender.com";
  const API_BASE_URL = "https://YOUR_BACKEND_URL";

  // QR 관련 요소
  const openQRBtn = document.getElementById("openQR");
  const qrModal = document.getElementById("qrModal");
  const qrVideo = document.getElementById("qrVideo");
  const qrCanvas = document.getElementById("qrCanvas");
  const cameraSelect = document.getElementById("cameraSelect");
  const closeQRBtn = document.getElementById("closeQR");

  // 음성인식 관련 요소
  const voiceBtn = document.getElementById("voiceBtn");
  const listeningOverlay = document.getElementById("listeningOverlay");
  const cancelListeningBtn = document.getElementById("cancelListening");

  // ===== 공통: 메시지 추가 함수 =====
  function addMessage(role, text) {
    if (!text) return;

    const msgWrap = document.createElement("div");
    msgWrap.className = `msg ${role === "user" ? "user" : "ai"}`;

    const avatar = document.createElement("div");
    avatar.className = "msg-avatar";
    avatar.textContent = role === "user" ? "U" : "AI";

    const contentWrap = document.createElement("div");
    contentWrap.className = "msg-content";

    const textP = document.createElement("p");
    textP.textContent = text;

    const timeP = document.createElement("div");
    timeP.className = "msg-time";
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    timeP.textContent = `${hh}:${mm}`;

    contentWrap.appendChild(textP);
    contentWrap.appendChild(timeP);

    if (role === "user") {
      msgWrap.appendChild(contentWrap);
      msgWrap.appendChild(avatar);
    } else {
      msgWrap.appendChild(avatar);
      msgWrap.appendChild(contentWrap);
    }

    messagesEl.appendChild(msgWrap);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  // ===== 처음 인사 메시지 =====
  addMessage(
    "ai",
    "안녕하세요! 도슨트AI입니다. 유물이나 전시, QR 코드에 대해 무엇이든 물어보세요."
  );

  // ===== 공통: 실제 서버에 보내는 함수 (텍스트 직접 받음) =====
  async function doSend(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    // 사용자 메시지 표시
    addMessage("user", trimmed);

    // '타이핑 중' 표시
    const typing = document.createElement("div");
    typing.className = "typing";
    typing.innerHTML = `
      <div class="msg-avatar">AI</div>
      <div class="typing-dots">
        <span class="dot"></span>
        <span class="dot"></span>
        <span class="dot"></span>
      </div>
    `;
    messagesEl.appendChild(typing);
    messagesEl.scrollTop = messagesEl.scrollHeight;

    try {
      const res = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: trimmed }],
        }),
      });

      const data = await res.json();
      messagesEl.removeChild(typing);

      if (data && data.success) {
        addMessage("ai", data.response);
      } else {
        addMessage("ai", "죄송합니다. 서버 응답을 받지 못했습니다.");
      }
    } catch (err) {
      console.error(err);
      messagesEl.removeChild(typing);
      addMessage(
        "ai",
        "죄송합니다. 서버에 연결할 수 없습니다. 서버가 켜져 있거나, 인터넷 연결 상태를 확인해 주세요."
      );
    }
  }

  // ===== 채팅 전송 (입력창 → AI) =====
  async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    userInput.value = "";
    await doSend(text);
  }

  sendBtn.addEventListener("click", sendMessage);
  userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
  });

  // ===== QR 스캔 기능 =====
  let qrStream = null;
  let qrScanning = false;
  const qrCtx = qrCanvas.getContext("2d");

  async function listCameras() {
    cameraSelect.innerHTML = "";
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = devices.filter((d) => d.kind === "videoinput");

    videoDevices.forEach((device, idx) => {
      const option = document.createElement("option");
      option.value = device.deviceId;
      option.textContent = device.label || `카메라 ${idx + 1}`;
      cameraSelect.appendChild(option);
    });
  }

  async function startQRStream(deviceId) {
    if (qrStream) {
      qrStream.getTracks().forEach((t) => t.stop());
      qrStream = null;
    }

    const constraints = {
      video: {
        deviceId: deviceId ? { exact: deviceId } : undefined,
        facingMode: deviceId ? undefined : "environment",
      },
    };

    qrStream = await navigator.mediaDevices.getUserMedia(constraints);
    qrVideo.srcObject = qrStream;

    qrVideo.onloadedmetadata = () => {
      qrVideo.play();
      qrCanvas.width = qrVideo.videoWidth;
      qrCanvas.height = qrVideo.videoHeight;
      qrScanning = true;
      scanLoop();
    };
  }

  function stopQRStream() {
    qrScanning = false;
    if (qrStream) {
      qrStream.getTracks().forEach((t) => t.stop());
      qrStream = null;
    }
  }

  function scanLoop() {
    if (!qrScanning) return;
    if (qrVideo.readyState === qrVideo.HAVE_ENOUGH_DATA) {
      qrCtx.drawImage(qrVideo, 0, 0, qrCanvas.width, qrCanvas.height);
      const imageData = qrCtx.getImageData(
        0,
        0,
        qrCanvas.width,
        qrCanvas.height
      );
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      });

      if (code && code.data) {
        const qrText = code.data.trim();
        if (qrText) {
          // QR 내용 그대로 AI에게 바로 질문
          closeQR();
          doSend(qrText);
        }
        return;
      }
    }
    requestAnimationFrame(scanLoop);
  }

  async function openQR() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("이 브라우저에서는 카메라를 사용할 수 없습니다.");
      return;
    }

    qrModal.classList.add("active");

    try {
      await listCameras();
      const firstDeviceId = cameraSelect.value || undefined;
      await startQRStream(firstDeviceId);
    } catch (err) {
      console.error(err);
      alert(
        "카메라를 켤 수 없습니다. 다른 앱에서 카메라를 사용 중인지, 또는 권한이 허용되었는지 확인해 주세요."
      );
      closeQR();
    }
  }

  function closeQR() {
    qrModal.classList.remove("active");
    stopQRStream();
  }

  openQRBtn.addEventListener("click", openQR);
  closeQRBtn.addEventListener("click", closeQR);
  cameraSelect.addEventListener("change", async () => {
    const deviceId = cameraSelect.value;
    if (deviceId) {
      await startQRStream(deviceId);
    }
  });

  // ===== 음성 인식 기능 =====
  let recognition = null;
  let recognizing = false;

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.warn("이 브라우저는 Web Speech API를 지원하지 않습니다.");
  } else {
    recognition = new SpeechRecognition();
    recognition.lang = "ko-KR";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      recognizing = true;
      voiceBtn.classList.add("recording");
      listeningOverlay.classList.add("active");
    };

    recognition.onend = () => {
      recognizing = false;
      voiceBtn.classList.remove("recording");
      listeningOverlay.classList.remove("active");
    };

    recognition.onerror = (e) => {
      console.error("Speech error", e);
      recognizing = false;
      voiceBtn.classList.remove("recording");
      listeningOverlay.classList.remove("active");
      if (e.error !== "aborted") {
        alert("음성 인식 중 오류가 발생했습니다.");
      }
    };

    recognition.onresult = (e) => {
      const transcript = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join("")
        .trim();

      if (transcript) {
        // 음성 인식된 내용을 바로 AI에게 질문
        doSend(transcript);
      }
    };
  }

  function startVoice() {
    if (!SpeechRecognition || !recognition) {
      alert("이 브라우저에서는 음성 인식을 사용할 수 없습니다.");
      return;
    }
    if (recognizing) {
      recognition.stop();
      return;
    }
    try {
      recognition.start();
    } catch (e) {
      console.error(e);
    }
  }

  voiceBtn.addEventListener("click", startVoice);

  cancelListeningBtn.addEventListener("click", () => {
    if (recognition && recognizing) {
      recognition.stop();
    } else {
      listeningOverlay.classList.remove("active");
      voiceBtn.classList.remove("recording");
    }
  });
});
