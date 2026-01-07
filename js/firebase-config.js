/**
 * Firebase Configuration
 * Initializes Firebase and exports Firestore database
 */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js';
import { getFirestore, collection, addDoc, query, where, getDocs } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyD4hRlwhAO8NnNp1nbE9pelCPIBfyRO8mE",
    authDomain: "web-base-e70aa.firebaseapp.com",
    projectId: "web-base-e70aa",
    storageBucket: "web-base-e70aa.firebasestorage.app",
    messagingSenderId: "57843287792",
    appId: "1:57843287792:web:186869e98329089b162435",
    measurementId: "G-D3H398K242"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

// Export for use in app.js
export { db, collection, addDoc, query, where, getDocs };
