const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const isFirebaseConfigured = !Object.values(firebaseConfig).some((value) =>
  value.startsWith("YOUR_") || value.includes("YOUR_PROJECT")
);

let db = null;

if (isFirebaseConfigured && window.firebase) {
  firebase.initializeApp(firebaseConfig);
  db = firebase.firestore();
} else {
  console.info("Firebase 설정 전입니다. localStorage 실습 모드로 실행합니다.");
}
