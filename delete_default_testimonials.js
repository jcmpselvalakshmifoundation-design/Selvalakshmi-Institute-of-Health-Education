import { initializeApp } from 'firebase/app';
import { getFirestore, doc, deleteDoc, getDocs, collection } from 'firebase/firestore';
import staticConfig from './firebase-applet-config.json' with { type: 'json' };

const firebaseConfig = {
  apiKey: staticConfig.apiKey,
  authDomain: staticConfig.authDomain,
  projectId: staticConfig.projectId,
  storageBucket: staticConfig.storageBucket,
  messagingSenderId: staticConfig.messagingSenderId,
  appId: staticConfig.appId,
  measurementId: staticConfig.measurementId,
};

const app = initializeApp(firebaseConfig);
const db = staticConfig.firestoreDatabaseId 
  ? getFirestore(app, staticConfig.firestoreDatabaseId)
  : getFirestore(app);

async function deleteTestimonials() {
  const ids = ["testimonial-video-1", "testimonial-video-2", "testimonial-audio-1", "testimonial-audio-2"];
  for (const id of ids) {
    try {
        const chunksSnap = await getDocs(collection(db, "testimonialVideos", id, "chunks"));
        for (const d of chunksSnap.docs) {
          await deleteDoc(doc(db, "testimonialVideos", id, "chunks", d.id));
        }
        await deleteDoc(doc(db, "testimonialVideos", id));
        console.log("Deleted", id);
    } catch(e) {
        console.error("Failed to delete", id, e.message);
    }
  }
}

deleteTestimonials().then(() => process.exit(0));
