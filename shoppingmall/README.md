# MarieU 결혼정보 웹앱

Firebase Firestore를 기반으로 한 마리유 결혼정보 회사의 웹 쇼핑 및 관리 시스템입니다.

## 🌟 주요 기능

### 고객 페이지
- **index.html** - 상품 목록 및 필터링
- **cart.html** - 장바구니 관리
- **checkout.html** - 주문서 작성
- **success.html** - 주문 완료 화면

### 관리자 페이지
- **admin.html** - 상품 등록 및 주문 관리

## 📁 폴더 구조

```
/
├── index.html              # 메인 페이지
├── cart.html               # 장바구니
├── checkout.html           # 주문서
├── success.html            # 주문 완료
├── admin.html              # 관리자 대시보드
├── css/
│   └── style.css           # 마리유 브랜드 스타일
├── js/
│   ├── firebase-config.js  # Firebase 설정
│   ├── utils.js            # 공용 유틸리티
│   ├── index.js            # 메인 페이지 로직
│   ├── cart.js             # 장바구니 로직
│   ├── checkout.js         # 주문서 로직
│   ├── success.js          # 완료 페이지 로직
│   └── admin.js            # 관리자 로직
├── netlify.toml            # Netlify 배포 설정
└── README.md               # 이 파일
```

## 🔧 Firebase 설정

### 1. Firebase 프로젝트 생성
1. [Firebase Console](https://console.firebase.google.com/)에 접속
2. 새 프로젝트 생성
3. Firestore Database 활성화 (테스트 모드로 시작)

### 2. Firebase 설정값 수정
`js/firebase-config.js`의 `firebaseConfig` 객체를 수정하세요:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 3. Firestore 컬렉션 생성

**products 컬렉션** (상품)
```
{
  name: "기본 상담권",
  category: "consultation",
  price: 99000,
  description: "전문가와의 1:1 상담",
  details: "초기 상담\n심화 상담\n최종 상담",
  color: "#E8630A",
  color2: "#C8A96E",
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

**orders 컬렉션** (주문)
```
{
  orderId: "unique-id",
  customer: {
    name: "신이은",
    phone: "010-0000-0000",
    email: "example@email.com",
    birthDate: "1990-01-01",
    gender: "female"
  },
  delivery: {
    address: "부산시 해운대구",
    addressDetail: "101호",
    memo: "배송 요청사항"
  },
  items: [
    { id, name, price, quantity }
  ],
  totalAmount: 99000,
  agreement: {
    termsOfService: true,
    privacyPolicy: true,
    marketing: false
  },
  status: "pending",
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

## 💾 LocalStorage 사용

장바구니 데이터는 `marieu_cart` 키로 localStorage에 저장됩니다:

```javascript
{
  "marieu_cart": [
    { id: "...", name: "...", price: 99000, quantity: 1 }
  ]
}
```

## 🎨 마리유 브랜드 컬러

- **Primary (Hermès Orange)**: #E8630A
- **Secondary (Warm Gold)**: #C8A96E
- **Accent (Dark Brown)**: #2c2417
- **Light (Ivory Cream)**: #F5F1EB

## 🚀 Netlify 배포

### 1. GitHub에 푸시
```bash
git init
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Netlify 연결
1. [Netlify](https://netlify.com)에 접속
2. "New site from Git" 클릭
3. GitHub 연결 및 저장소 선택
4. 배포 설정:
   - **Base directory**: `.` (루트)
   - **Build command**: (빈칸)
   - **Publish directory**: `.` (루트)

### 3. 환경 변수 설정
Netlify 대시보드의 **Site settings → Environment** 에서:
- `FIREBASE_API_KEY`
- `FIREBASE_AUTH_DOMAIN`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_STORAGE_BUCKET`
- `FIREBASE_MESSAGING_SENDER_ID`
- `FIREBASE_APP_ID`

추가 후 재배포

## 📋 사용 방법

### 고객
1. **index.html**에서 상품 탐색
2. **cart.html**에서 장바구니 확인
3. **checkout.html**에서 주문 정보 입력
4. **success.html**에서 주문 완료 확인

### 관리자
1. **admin.html** → "상품 관리" 탭
   - 새 상품 추가
   - 등록된 상품 조회/삭제
2. **admin.html** → "주문 관리" 탭
   - 고객 주문 목록 조회
   - 주문 상세 정보 확인
   - 주문 상태 변경 (pending → confirmed → processing → completed)

## 🔐 Firestore 보안 규칙

테스트 단계에서는 아래 규칙을 사용하세요:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 누구나 읽기 가능
    match /products/{document=**} {
      allow read;
    }
    
    // 누구나 주문 추가 가능
    match /orders/{document=**} {
      allow read, write;
    }
  }
}
```

**프로덕션 환경에서는 관리자 인증을 추가하세요.**

## 📱 반응형 디자인

- 데스크톱 (1200px 이상)
- 태블릿 (768px - 1199px)
- 모바일 (479px 이하)

## 🛠️ 기술 스택

- HTML5
- CSS3 (변수, 그리드, 플렉스박스)
- Vanilla JavaScript (ES6+)
- Firebase SDK 9.23.0
- Firestore Database

## 📝 주요 함수

### Cart (utils.js)
- `Cart.getAll()` - 장바구니 모든 상품
- `Cart.addItem(product)` - 상품 추가
- `Cart.removeItem(productId)` - 상품 제거
- `Cart.updateQuantity(productId, quantity)` - 수량 변경
- `Cart.getTotal()` - 총액 계산
- `Cart.clear()` - 장바구니 비우기

### 유틸리티
- `formatPrice(price)` - 한국 원화 포맷
- `formatDate(date)` - 날짜 포맷
- `showSuccess(message)` - 성공 메시지
- `generateId()` - UUID 생성

## ⚠️ 주의사항

1. **API Key 관리**: Firebase 설정값은 절대 공개 저장소에 커밋하지 마세요
2. **Firestore 비용**: 읽기/쓰기 작업에 비용이 발생할 수 있습니다
3. **CORS**: Firebase Console에서 도메인 설정 필요
4. **데이터 검증**: 프로덕션에서는 백엔드 검증 추가 필요

## 🆘 트러블슈팅

### Firebase 연결 오류
- API Key 확인
- Firestore 컬렉션 생성 확인
- 보안 규칙 확인

### 장바구니 데이터 안 보임
- 브라우저 개발자 도구 → Application → LocalStorage 확인
- 캐시 삭제 후 재시도

### 주문 저장 실패
- Firestore 쓰기 권한 확인
- 네트워크 연결 확인
- 브라우저 콘솔 에러 메시지 확인

## 📧 문의

마리우 고객센터
- 전화: 051-0000-0000
- 위치: 부산시 해운대구 센텀시티 Worldmark Centum 1F

---

**Last Updated**: 2026-05-14
**Version**: 1.0.0
