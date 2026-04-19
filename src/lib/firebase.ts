import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json' assert { type: 'json' };

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const storage = getStorage(app);

async function testConnection() {
  try {
    // Attempt to read a dummy document to verify connection
    await getDocFromServer(doc(db, '_connection_test', 'status'));
    console.debug('Firebase Cloud Connection: OK');
  } catch (error: any) {
    if (error?.message?.includes('offline')) {
      console.error("Firebase is offline. Check your configuration or network.");
    } else {
      console.warn("Firebase connected (with expected permission warning or initial setup):", error.message);
    }
  }
}

testConnection();
