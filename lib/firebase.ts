import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported, Analytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage, FirebaseStorage } from "firebase/storage";

// Firebase 설정값 (환경 변수에서 로드)
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Next.js Fast Refresh 및 중복 초기화 방지 (싱글톤 패턴)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Cloud Firestore 인스턴스 초기화
const db = getFirestore(app);

// Firebase Storage 인스턴스 초기화 (storageBucket 미설정 환경에서도 안전하게 처리)
let storage: FirebaseStorage | null = null;
if (firebaseConfig.storageBucket) {
  storage = getStorage(app);
}

// Firebase Authentication 및 Google Provider 초기화
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// SSR(서버 사이드 렌더링) 환경 크래시 방지: 브라우저 환경에서만 Analytics 초기화
let analytics: Analytics | null = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}

export { app, analytics, db, storage, auth, googleProvider };
