// =====================================================
// KASHPOINT - FIREBASE CONFIGURATION
// =====================================================

import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// =====================================================
// FIREBASE CONFIG
// =====================================================

const firebaseConfig = {

    apiKey: "AIzaSyCu6iVaJJqAb4vRUmedfdXvvYw74ySIdCk",

    authDomain: "kash-point.firebaseapp.com",

    projectId: "kash-point",

    storageBucket: "kash-point.firebasestorage.app",

    messagingSenderId: "741171296168",

    appId: "1:741171296168:web:418bc7893001e68ede8f9d",

    measurementId: "G-RM5BQ93P7J"

};


// =====================================================
// INITIALIZE FIREBASE
// =====================================================

const app =
    initializeApp(firebaseConfig);


// =====================================================
// AUTHENTICATION
// =====================================================

const auth =
    getAuth(app);


// =====================================================
// FIRESTORE
// =====================================================

const db =
    getFirestore(app);


// =====================================================
// EXPORT
// =====================================================

export {
    app,
    auth,
    db
};