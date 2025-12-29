import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

// Firebase configuration for crossover-event project
const firebaseConfig = {
  apiKey: 'AIzaSyCfsU47KfCcVoRqFWPZNftSKAwe8RUPRnQ',
  authDomain: 'crossover-event.firebaseapp.com',
  projectId: 'crossover-event',
  storageBucket: 'crossover-event.firebasestorage.app',
  messagingSenderId: '190737221400',
  appId: '1:190737221400:web:a4ebed56628b2770a5c06d',
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firestore
export const db = getFirestore(app)

export default app
