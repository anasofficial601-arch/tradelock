import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyC1HlWnCuBEHwDF9X9hcXpPUqjRIWnqPDU",
    authDomain: "tradelock-73785.firebaseapp.com",
    projectId: "tradelock-73785",
    storageBucket: "tradelock-73785.firebasestorage.app",
    messagingSenderId: "687712331582",
    appId: "1:687712331582:web:58147e3b9b0d420cb2ae6f",
    measurementId: "G-8VN92PM8KK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth };
