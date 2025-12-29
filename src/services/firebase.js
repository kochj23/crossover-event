import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

// Firebase configuration for crossover-event project
// NOTE: These keys are intentionally public. Firebase client SDK keys are designed
// to be exposed in client-side code. Security is enforced through Firestore
// security rules, not by hiding these configuration values.
// See: https://firebase.google.com/docs/projects/api-keys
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
