# 🎨 AI 박물관 도슨트 API 서버

Gemini API를 활용한 박물관 유물 설명 챗봇 백엔드 서버입니다.

## 📋 목차

- [주요 기능](#주요-기능)
- [기술 스택](#기술-스택)
- [설치 방법](#설치-방법)
- [환경 설정](#환경-설정)
- [실행 방법](#실행-방법)
- [API 사용법](#api-사용법)
- [테스트](#테스트)

## ✨ 주요 기능

- 🤖 **AI 도슨트 챗봇**: Gemini API 기반 자연어 대화
- 📚 **유물별 전문 설명**: 각 유물에 특화된 맞춤형 응답
- 💬 **대화 컨텍스트 유지**: 이전 대화 내용을 기억하는 연속 대화
- 🎭 **페르소나 설정**: '아띠'라는 친근한 도슨트 캐릭터
- 🔒 **지식 범위 제한**: 공식 유물 자료에만 기반한 정확한 답변

## 🛠 기술 스택

- **Runtime**: Node.js
- **Framework**: Express.js
- **AI**: Google Gemini 1.5 Pro API
- **Language**: JavaScript (ES Modules)

## 📦 설치 방법

### 1. 프로젝트 폴더 이동

```bash
cd museum-docent-api
```

### 2. 의존성 설치

```bash
npm install
```

설치되는 패키지:
- `express`: 웹 서버 프레임워크
- `@google/generative-ai`: Gemini API 클라이언트
- `dotenv`: 환경 변수 관리
- `cors`: CORS 설정

## 🔐 환경 설정

### 1. Gemini API 키 발급

1. [Google AI Studio](https://makersuite.google.com/app/apikey) 방문
2. Google 계정으로 로그인
3. "Get API Key" 버튼 클릭
4. API 키 복사

### 2. .env 파일 설정

프로젝트 폴더의 `.env` 파일을 열어 API 키를 입력하세요:

```env
GEMINI_API_KEY=여기에_실제_API_키_입력
PORT=3001
```

⚠️ **중요**: API 키는 절대 GitHub 등에 공유하지 마세요!

## 🚀 실행 방법

### 일반 실행

```bash
npm start
```

### 개발 모드 (자동 재시작)

```bash
npm run dev
```

서버가 정상적으로 실행되면 다음과 같은 메시지가 표시됩니다:

```
==================================================
🎨 AI 박물관 도슨트 서버 (Gemini API)
==================================================
📚 유물 3개 로드 완료
📡 서버 포트: 3001
🌐 서버 주소: http://localhost:3001
==================================================
```

## 📡 API 사용법

### 1. 유물 목록 조회

```http
GET http://localhost:3001/artifacts
```

**응답 예시**:
```json
{
  "success": true,
  "count": 3,
  "artifacts": [
    {
      "id": "101",
      "name": "청자 상감 운학문 매병",
      "period": "고려 13세기",
      "origin": "한국"
    }
  ]
}
```

### 2. 특정 유물 상세 정보

```http
GET http://localhost:3001/artifacts/101
```

### 3. AI 채팅 (메인 기능)

```http
POST http://localhost:3001/chat
Content-Type: application/json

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

**응답 예시**:
```json
{
  "success": true,
  "artifactId": "101",
  "artifactName": "청자 상감 운학문 매병",
  "response": "안녕하세요! [청자 상감 운학문 매병]에 오신 것을 환영합니다...",
  "timestamp": "2025-11-08T12:34:56.789Z"
}
```

### 4. 연속 대화

```json
{
  "artifactId": "101",
  "messages": [
    {
      "role": "user",
      "content": "안녕하세요"
    },
    {
      "role": "assistant",
      "content": "안녕하세요! [청자 상감 운학문 매병]에 오신 것을 환영합니다..."
    },
    {
      "role": "user",
      "content": "이 유물은 언제 만들어졌나요?"
    }
  ]
}
```

## 🧪 테스트

### Postman으로 테스트하기

1. **Postman 설치** (https://www.postman.com/downloads/)

2. **새 Request 만들기**
   - Method: `POST`
   - URL: `http://localhost:3001/chat`
   - Headers: `Content-Type: application/json`

3. **Body에 JSON 입력** (raw → JSON 선택)

4. **Send 버튼 클릭**

### 테스트 시나리오

#### 시나리오 1: 첫 인사
```json
{
  "artifactId": "101",
  "messages": [
    {"role": "user", "content": "안녕하세요"}
  ]
}
```

#### 시나리오 2: 유물 설명 요청
```json
{
  "artifactId": "102",
  "messages": [
    {"role": "user", "content": "이 금관에 대해 설명해주세요"}
  ]
}
```

#### 시나리오 3: 구체적인 질문
```json
{
  "artifactId": "103",
  "messages": [
    {"role": "user", "content": "반가사유상의 손 모양이 의미하는 게 뭔가요?"}
  ]
}
```

## 📁 프로젝트 구조

```
museum-docent-api/
├── server.js           # 메인 서버 파일
├── promptBuilder.js    # AI 프롬프트 생성기
├── artifacts.json      # 유물 데이터베이스
├── package.json        # 프로젝트 설정
├── .env               # 환경 변수 (API 키)
└── README.md          # 사용 설명서
```

## 🔍 문제 해결

### API 키 오류
```
❌ GEMINI_API_KEY가 .env 파일에 설정되지 않았습니다.
```
→ `.env` 파일에 올바른 API 키를 입력했는지 확인하세요.

### 유물을 찾을 수 없음
```json
{
  "success": false,
  "message": "ID 999에 해당하는 유물을 찾을 수 없습니다."
}
```
→ `artifacts.json`에 있는 유물 ID(101, 102, 103)를 사용하세요.

### 포트 충돌
```
Error: listen EADDRINUSE: address already in use :::3001
```
→ `.env` 파일에서 PORT를 다른 번호(예: 3002)로 변경하세요.

## 📝 추가 개발 아이디어

- [ ] 유물 이미지 업로드 및 비전 API 연동
- [ ] 대화 기록 저장 (데이터베이스 연동)
- [ ] 다국어 지원 (영어, 중국어, 일본어)
- [ ] 음성 입출력 기능
- [ ] 관리자 페이지 (유물 CRUD)
- [ ] 사용자 피드백 시스템

## 📄 라이선스

ISC

## 👨‍💻 개발자

- AI 도슨트 이름: **아띠**
- 담당 유물: 국립중앙박물관 소장품

---

**Happy Coding! 🎨**
