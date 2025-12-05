# 📱 QR 코드로 접속 가능한 AI 도슨트 설정 가이드

박물관에서 관람객이 QR 코드를 스캔하여 AI 도슨트를 이용할 수 있도록 설정하는 방법입니다.

## 🎯 목표

1. ✅ 백엔드 서버를 인터넷에 공개
2. ✅ 프론트엔드 웹사이트 배포
3. ✅ QR 코드 생성
4. ✅ 음성 + 텍스트 채팅 기능 제공

---

## 🚀 방법 1: ngrok 사용 (가장 빠르고 쉬움)

ngrok을 사용하면 로컬 서버를 인터넷에 바로 공개할 수 있습니다.

### 1단계: ngrok 설치

**Windows:**
1. https://ngrok.com/download 방문
2. ngrok.exe 다운로드
3. 원하는 폴더에 압축 해제 (예: `C:\ngrok`)

**회원가입 (무료):**
1. https://dashboard.ngrok.com/signup 에서 가입
2. Auth Token 복사

### 2단계: ngrok 설정

PowerShell을 열고:

```powershell
cd C:\ngrok
.\ngrok config add-authtoken YOUR_AUTH_TOKEN
```

### 3단계: 백엔드 서버 공개

**터미널 1 - 백엔드 실행:**
```powershell
cd museum-docent-api
npm start
```
서버가 `http://localhost:3000` 에서 실행됨

**터미널 2 - ngrok으로 공개:**
```powershell
cd C:\ngrok
.\ngrok http 3000
```

**결과:**
```
Session Status                online
Forwarding                    https://abc123.ngrok.io -> http://localhost:3000
```

`https://abc123.ngrok.io` 주소를 복사하세요! 이것이 **공개 백엔드 주소**입니다.

### 4단계: 프론트엔드 수정

`museum-docent-frontend/script.js` 파일 열기:

```javascript
// 2번째 줄 수정
const API_BASE_URL = 'https://abc123.ngrok.io'; // ngrok 주소로 변경
```

### 5단계: 프론트엔드 공개

**방법 A: GitHub Pages (권장)**

1. GitHub 계정 생성
2. 새 Repository 생성 (`museum-docent`)
3. `museum-docent-frontend` 폴더의 파일들 업로드
4. Settings → Pages → Source: main branch 선택
5. 공개 URL: `https://yourusername.github.io/museum-docent`

**방법 B: Netlify (더 쉬움)**

1. https://www.netlify.com 방문
2. "Add new site" → "Deploy manually"
3. `museum-docent-frontend` 폴더를 드래그 앤 드롭
4. 자동으로 URL 생성: `https://random-name.netlify.app`

**방법 C: ngrok으로 프론트엔드도 공개**

```powershell
# 터미널 3 - 프론트엔드 서버 실행
cd museum-docent-frontend
python -m http.server 8080

# 터미널 4 - ngrok으로 공개
cd C:\ngrok
.\ngrok http 8080
```

결과: `https://xyz456.ngrok.io` (프론트엔드 주소)

### 6단계: QR 코드 생성

**온라인 생성기 사용:**
1. https://www.qr-code-generator.com 방문
2. URL 입력: `https://yourusername.github.io/museum-docent`
3. QR 코드 다운로드 (PNG 파일)
4. 인쇄하여 유물 옆에 부착!

**또는 Python으로 생성:**
```python
pip install qrcode[pil]

# qr_generator.py
import qrcode

url = "https://yourusername.github.io/museum-docent"
qr = qrcode.QRCode(version=1, box_size=10, border=5)
qr.add_data(url)
qr.make(fit=True)

img = qr.make_image(fill_color="black", back_color="white")
img.save("museum_docent_qr.png")
print("QR 코드 생성 완료!")
```

---

## 🌐 방법 2: 실제 서버 배포 (프로덕션)

### 백엔드: Heroku 또는 Railway

**Railway (추천):**
1. https://railway.app 가입
2. "New Project" → "Deploy from GitHub repo"
3. `museum-docent-api` 폴더 업로드
4. 환경 변수 설정:
   - `GEMINI_API_KEY`: 실제 API 키
   - `PORT`: 3000
5. 자동으로 URL 생성: `https://your-app.railway.app`

### 프론트엔드: Netlify 또는 Vercel

위의 "방법 B" 참조

---

## 📱 모바일 사용 가이드

### 음성 인식 지원 브라우저
- ✅ Chrome (Android/iOS)
- ✅ Safari (iOS)
- ✅ Edge (Android)
- ❌ Firefox (지원 안 됨 - 텍스트만 가능)

### 사용 방법

1. **QR 코드 스캔**
   - 스마트폰 카메라 앱 열기
   - QR 코드에 초점 맞추기
   - 링크 클릭하여 웹사이트 접속

2. **유물 선택**
   - 화면 왼쪽 (또는 위쪽)에서 유물 선택

3. **음성 모드 사용**
   - 🎤 버튼 클릭
   - 마이크 권한 허용
   - 큰 원형 버튼을 눌러 질문하기
   - AI가 음성으로 답변

4. **텍스트 모드 사용**
   - 💬 버튼 클릭
   - 키보드로 질문 입력
   - 전송 버튼 또는 Enter

---

## 🎨 박물관 설치 예시

### 유물 안내판 디자인

```
┌───────────────────────────────┐
│                               │
│    청자 상감 운학문 매병       │
│    Celadon Vase with          │
│    Inlaid Cranes              │
│                               │
│  [QR CODE]                    │
│                               │
│  📱 스캔하여 AI 도슨트와      │
│     대화하세요                │
│                               │
│  🎤 음성 질문 가능            │
│  💬 텍스트 채팅 가능          │
│                               │
└───────────────────────────────┘
```

### 각 유물마다 다른 QR 코드

**방법 1: URL 파라미터 사용**

QR 코드마다 다른 URL:
- 유물 101: `https://your-site.com?artifact=101`
- 유물 102: `https://your-site.com?artifact=102`
- 유물 103: `https://your-site.com?artifact=103`

`script.js`에서 자동 선택:
```javascript
// URL 파라미터 읽기
const urlParams = new URLSearchParams(window.location.search);
const artifactParam = urlParams.get('artifact');

if (artifactParam) {
    // 자동으로 유물 선택
    selectArtifact(artifactParam);
}
```

**방법 2: 각 유물별 별도 페이지**
- `https://your-site.com/artifact-101.html`
- `https://your-site.com/artifact-102.html`
- `https://your-site.com/artifact-103.html`

---

## ⚙️ 설정 체크리스트

### 배포 전 확인사항

- [ ] 백엔드 `.env` 파일에 실제 Gemini API 키 입력
- [ ] 프론트엔드 `script.js`의 API_BASE_URL을 공개 주소로 변경
- [ ] 백엔드 CORS 설정 확인 (`cors()` 미들웨어)
- [ ] HTTPS 사용 (음성 인식에 필수)
- [ ] 모바일 브라우저에서 테스트

### 테스트 방법

1. **데스크톱 브라우저**
   - Chrome에서 공개 URL 접속
   - 유물 선택 → 텍스트 채팅 테스트
   - 음성 모드 → 마이크 권한 허용 → 음성 테스트

2. **모바일 브라우저**
   - QR 코드 스캔 또는 URL 직접 입력
   - 유물 선택
   - 음성 모드 테스트 (마이크 권한 필수)
   - 텍스트 모드 테스트

---

## 🔧 문제 해결

### "서버 연결 실패"
- 백엔드 ngrok이 실행 중인지 확인
- `script.js`의 API_BASE_URL이 올바른지 확인
- ngrok 무료 버전은 8시간 후 URL이 변경됨 → 재시작 필요

### "마이크 권한이 없습니다"
- HTTPS 필수 (HTTP는 음성 인식 불가)
- 브라우저 설정에서 마이크 권한 확인
- Chrome: 주소창 왼쪽 자물쇠 → 권한 설정

### "음성 인식이 안 됩니다"
- Chrome, Safari, Edge 사용 확인
- Firefox는 음성 인식 미지원
- 조용한 환경에서 테스트
- 마이크가 제대로 작동하는지 확인

### QR 코드 스캔 안 됨
- QR 코드 이미지 품질 확인
- 충분한 크기로 인쇄 (최소 5cm x 5cm)
- 조명이 밝은 곳에 부착

---

## 💰 비용

### 무료 옵션
- **ngrok**: 무료 (8시간 세션, 재시작 필요)
- **GitHub Pages**: 무료
- **Netlify**: 무료 (월 100GB 대역폭)
- **Railway**: 무료 (월 $5 크레딧)
- **Gemini API**: 무료 (월 60 requests/minute)

### 유료 옵션 (더 안정적)
- **ngrok Pro**: $8/월 (영구 URL)
- **Railway Pro**: $5/월~
- **Vercel Pro**: $20/월~

---

## 📊 운영 팁

### 분석 추가
Google Analytics 또는 Plausible로 방문자 추적

### 다국어 지원
`artifacts.json`에 영어/중국어/일본어 추가

### 접근성
큰 버튼, 고대비 색상으로 노인층 배려

### 오프라인 모드
Service Worker로 오프라인에서도 작동

---

## 🎉 완료!

이제 박물관 관람객들이 QR 코드를 스캔하여 **음성 또는 텍스트**로 AI 도슨트와 대화할 수 있습니다!

**다음 단계:**
1. ngrok으로 백엔드 공개
2. Netlify로 프론트엔드 배포
3. QR 코드 생성 및 인쇄
4. 유물 옆에 부착
5. 테스트!

**행운을 빕니다! 🚀**
