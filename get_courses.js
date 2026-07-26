import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

// Need the config from src/config.ts
import fs from 'fs';
const configContent = fs.readFileSync('src/config.ts', 'utf-8');
console.log(configContent);
