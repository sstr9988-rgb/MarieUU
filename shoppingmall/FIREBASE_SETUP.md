# Firebase 초기 설정 가이드

## ✅ 단계별 설정

### 1단계: Firebase 프로젝트 생성

1. https://console.firebase.google.com/ 접속
2. "프로젝트 만들기" 클릭
   - 프로젝트명: `marieu-wedding` (또는 선택)
   - Google Analytics 비활성화 (선택사항)
3. 프로젝트 생성 완료 대기 (1-2분)

### 2단계: Firestore Database 설정

1. 왼쪽 사이드바 → "빌드" → "Firestore Database" 클릭
2. "데이터베이스 만들기" 클릭
3. 위치: `asia-northeast1` (도쿄) 또는 가까운 지역 선택
4. 보안 규칙: **테스트 모드** 선택 (개발용)
5. "만들기" 클릭

### 3단계: Firebase 설정값 복사

1. 프로젝트 설정 (톱니바퀴 아이콘) → "프로젝트 설정"
2. "내 앱" 섹션에서 웹 앱 추가
   - 앱 별칭: `marieu-web` (또는 선택)
3. Firebase SDK 스니펫에서 `firebaseConfig` 복사

예시:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyDxxx...",
  authDomain: "marieu-abc123.firebaseapp.com",
  projectId: "marieu-abc123",
  storageBucket: "marieu-abc123.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

### 4단계: 설정값 파일에 저장

`js/firebase-config.js`의 `firebaseConfig` 객체를 위에서 복사한 값으로 교체:

```javascript
// js/firebase-config.js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY", // ← 여기
  authDomain: "YOUR_PROJECT.firebaseapp.com", // ← 여기
  projectId: "YOUR_PROJECT_ID", // ← 여기
  storageBucket: "YOUR_PROJECT.appspot.com", // ← 여기
  messagingSenderId: "YOUR_SENDER_ID", // ← 여기
  appId: "YOUR_APP_ID" // ← 여기
};
```

### 5단계: Firestore 컬렉션 생성

1. Firestore 데이터베이스 페이지
2. "컬렉션 시작" 클릭

#### a) products 컬렉션
- 컬렉션 ID: `products`
- 문서 ID: 자동 생성
- 첫 번째 문서 데이터:

```json
{
  "name": "기본 상담권",
  "category": "consultation",
  "price": 99000,
  "description": "전문가와의 1:1 상담 서비스",
  "details": "초기 상담\n심화 상담\n맞춤형 조언",
  "color": "#E8630A",
  "color2": "#C8A96E",
  "createdAt": (현재 날짜/시간),
  "updatedAt": (현재 날짜/시간)
}
```

- "저장" 클릭

#### b) orders 컬렉션
- 컬렉션 ID: `orders`
- 문서 ID: 자동 생성 (나중에 데이터 추가됨)
- 빈 컬렉션으로 생성 가능

### 6단계: 샘플 상품 추가 (선택사항)

관리자 페이지(admin.html)에서 직접 추가:
1. `index.html` 열기
2. 네비게이션 → "관리" 클릭
3. "상품 관리" 탭 → 새 상품 추가

또는 Firebase Console에서 직접 추가:
1. Firestore → products 컬렉션
2. "문서 추가" → 데이터 입력

### 7단계: 보안 규칙 설정 (프로덕션 전)

1. Firestore Database → "규칙" 탭
2. 아래 규칙으로 교체:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 상품은 누구나 읽기 가능
    match /products/{document=**} {
      allow read;
    }
    
    // 주문은 누구나 추가 가능 (개발 단계)
    match /orders/{document=**} {
      allow read, write;
    }
  }
}
```

3. "게시" 클릭

**⚠️ 주의**: 프로덕션 환경에서는 더 엄격한 규칙으로 변경하세요!

## 🧪 테스트

### 1. 로컬 테스트
```bash
# 간단한 HTTP 서버 시작 (Python)
python3 -m http.server 8000

# 또는 Node.js
npx http-server
```

브라우저에서 `http://localhost:8000` 열기

### 2. 기능 확인
- [ ] index.html에서 상품 표시 확인
- [ ] 장바구니에 상품 추가
- [ ] cart.html에서 장바구니 내용 확인
- [ ] checkout.html에서 주문서 작성
- [ ] admin.html에서 관리자 기능 테스트

## 🚀 배포 (Netlify)

### 1단계: GitHub 저장소 생성
```bash
git init
git add .
git commit -m "Initial MarieU web app"
git remote add origin https://github.com/your-username/marieu.git
git branch -M main
git push -u origin main
```

### 2단계: Netlify 배포
1. https://app.netlify.com/ 접속
2. "Add new site" → "Connect to Git"
3. GitHub 계정 연결
4. 저장소 선택
5. 빌드 설정:
   - **Base directory**: `.`
   - **Build command**: (빈칸)
   - **Publish directory**: `.`

### 3단계: 환경 변수 설정
1. Netlify 대시보드 → Site settings
2. "Build & deploy" → "Environment" 클릭
3. "Edit variables" → Firebase 설정값 추가

## 📊 Firebase 무료 요금제

**Spark Plan** (무료):
- 저장소: 1GB
- 다운로드: 10GB/월
- 문서 읽기: 50,000/일
- 문서 쓰기: 20,000/일

테스트 단계에서는 충분합니다.

## ⚠️ 일반적인 문제

### "api-key가 유효하지 않습니다"
→ Firebase 설정값이 잘못되었음
→ Console에서 다시 복사

### "권한이 없습니다"
→ Firestore 보안 규칙 확인
→ 테스트 모드로 변경 후 재시도

### "상품이 안 보임"
→ products 컬렉션이 생성되었는지 확인
→ 샘플 데이터 추가 후 재시도

### "localStorage 오류"
→ 브라우저 개발자 도구 열기
→ Console 탭에서 에러 메시지 확인

## 📞 추가 지원

Firebase 공식 문서:
- https://firebase.google.com/docs/firestore
- https://firebase.google.com/docs/web/setup

---

**설정 완료 체크리스트**
- [ ] Firebase 프로젝트 생성
- [ ] Firestore Database 활성화
- [ ] firebase-config.js 업데이트
- [ ] products 컬렉션 생성
- [ ] orders 컬렉션 생성
- [ ] 보안 규칙 설정
- [ ] 로컬 테스트 완료
- [ ] Netlify 배포 완료
