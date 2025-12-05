# 🚀 빠른 시작 가이드 (Windows)

## 1️⃣ 필수 준비물

- ✅ Node.js 설치 (https://nodejs.org)
- ✅ Gemini API 키 (https://makersuite.google.com/app/apikey)
- ✅ Postman 설치 (선택, 테스트용)

## 2️⃣ 설치 단계 (PowerShell에서 실행)

### Step 1: 프로젝트 폴더로 이동
```powershell
cd C:\Users\user\OneDrive\museum-docent-api
```
*실제 경로에 맞게 수정하세요*

### Step 2: 실행 정책 임시 변경 (필요시)
```powershell
Set-ExecutionPolicy Bypass -Scope Process
```

### Step 3: 패키지 설치
```powershell
npm install
```

### Step 4: API 키 설정
`.env` 파일을 메모장으로 열어서 실제 API 키를 입력하세요:
```
GEMINI_API_KEY=여기에_실제_API_키_붙여넣기
PORT=3001
```

### Step 5: 서버 실행
```powershell
npm start
```

## 3️⃣ 테스트하기

### Postman 테스트

1. **새 Request 생성**
   - Method: `POST`
   - URL: `http://localhost:3001/chat`

2. **Headers 설정**
   - Key: `Content-Type`
   - Value: `application/json`

3. **Body 입력** (raw → JSON)
```json
{
  "artifactId": "101",
  "messages": [
    {
      "role": "user",
      "content": "안녕하세요"
    }
  ]
}
```

4. **Send 버튼 클릭** → AI 응답 확인!

### 다른 유물 테스트

- `"artifactId": "101"` → 청자 상감 운학문 매병
- `"artifactId": "102"` → 금관
- `"artifactId": "103"` → 반가사유상

## 4️⃣ 자주 발생하는 문제

### ❌ "GEMINI_API_KEY가 설정되지 않았습니다"
→ `.env` 파일에 API 키를 올바르게 입력했는지 확인

### ❌ "포트가 이미 사용 중입니다"
→ `.env` 파일에서 PORT를 3002로 변경

### ❌ "artifacts.json을 읽을 수 없습니다"
→ 프로젝트 폴더에 모든 파일이 있는지 확인

### ❌ "npm을 찾을 수 없습니다"
→ Node.js가 설치되어 있는지 확인 (`node -v` 실행)

## 5️⃣ 서버 종료

PowerShell에서 `Ctrl + C` 입력

## 📞 도움말

- 전체 문서: `README.md` 참조
- API 목록:
  - `GET /artifacts` - 유물 목록
  - `GET /artifacts/:id` - 유물 상세
  - `POST /chat` - AI 채팅

---

**성공적인 실행을 기원합니다! 🎉**
