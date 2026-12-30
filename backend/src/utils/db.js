import fs from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'db.json');

export const readDB = () => {
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify({ families: [], landlords: [], officials: [] }, null, 2));
  }
  const data = fs.readFileSync(dbPath, 'utf-8');
  const parsedData = JSON.parse(data);
  
  // Ensure collections exist even in old databases
  if (!parsedData.landlords) parsedData.landlords = [];
  if (!parsedData.officials) parsedData.officials = [];
  
  return parsedData;
};

export const writeDB = (data) => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};
