import { db } from "./utils/firebase.js";
import { writeFileSync } from "fs";

async function exportFirestore() {
  const snapshot = await db.collection("parkir").get();
  const data = {};

  snapshot.forEach((doc) => {
    data[doc.id] = doc.data();
  });

  writeFileSync("backup-firestore.json", JSON.stringify(data, null, 2));
  console.log("Berhasil export ke backup-firestore.json!");
}

exportFirestore();