import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, updateDoc } from "firebase/firestore";
import fs from "fs";

const config = JSON.parse(fs.readFileSync("./firebase-applet-config.json", "utf-8"));

const app = initializeApp(config);
const db = getFirestore(app, config.firestoreDatabaseId || "(default)");

async function migrateStudents() {
  console.log("Fetching courses and students from Firestore...");
  const coursesSnap = await getDocs(collection(db, "courses"));
  const courses = coursesSnap.docs.map(d => ({ id: d.id, ...d.data() }));

  console.log(`Loaded ${courses.length} courses:`);
  courses.forEach(c => console.log(` - ID: "${c.id}", Title: "${c.title}"`));

  const studentsSnap = await getDocs(collection(db, "students"));
  const students = studentsSnap.docs.map(d => ({ id: d.id, ...d.data() }));

  console.log(`\nLoaded ${students.length} students. Checking courseId alignment...`);

  let updatedCount = 0;

  for (const student of students) {
    const rawCourseId = student.courseId || "";
    
    // Find matching course
    const matchedCourse = courses.find(c => {
      const sId = rawCourseId.trim().toLowerCase();
      const cId = (c.id || "").trim().toLowerCase();
      const cTitle = (c.title || "").trim().toLowerCase();

      if (cId === sId || cTitle === sId) return true;
      if (cTitle && sId && (cTitle.includes(sId) || sId.includes(cTitle))) return true;
      if (cId && sId && (cId.includes(sId) || sId.includes(cId))) return true;

      const cleanS = sId.replace(/[^\w\u0B80-\u0BFF]/g, "");
      const cleanTitle = cTitle.replace(/[^\w\u0B80-\u0BFF]/g, "");
      const cleanId = cId.replace(/[^\w\u0B80-\u0BFF]/g, "");

      if (cleanS && cleanTitle && (cleanTitle === cleanS || cleanTitle.includes(cleanS) || cleanS.includes(cleanTitle))) return true;
      if (cleanS && cleanId && (cleanId === cleanS || cleanId.includes(cleanS) || cleanS.includes(cleanId))) return true;

      return false;
    }) || courses[0];

    if (matchedCourse) {
      const targetCourseId = matchedCourse.id;
      if (student.courseId !== targetCourseId) {
        console.log(`Updating student ${student.id} (${student.fullName || student.name}): courseId "${student.courseId}" -> "${targetCourseId}"`);
        await updateDoc(doc(db, "students", student.id), {
          courseId: targetCourseId
        });
        updatedCount++;
      } else {
        console.log(`Student ${student.id} (${student.fullName || student.name}) already aligned with courseId "${targetCourseId}".`);
      }
    } else {
      console.log(`No course matched for student ${student.id} (${student.fullName || student.name}).`);
    }
  }

  console.log(`\nMigration complete! Updated ${updatedCount} student records.`);
  process.exit(0);
}

migrateStudents().catch(err => {
  console.error("Migration error:", err);
  process.exit(1);
});
