import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { getSupabase, STORAGE_BUCKET } from '../src/utils/supabase.js';

dotenv.config();

const dbPath = path.join(process.cwd(), 'db.json');

const getMimeType = (filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.pdf') return 'application/pdf';
  return 'application/octet-stream';
};

const migrateLocalFile = async (supabase, relativeUrl, folder) => {
  if (!relativeUrl || typeof relativeUrl !== 'string' || !relativeUrl.startsWith('/uploads/')) {
    return relativeUrl;
  }

  const localPath = path.join(process.cwd(), relativeUrl.replace(/^\//, ''));
  if (!fs.existsSync(localPath)) {
    console.warn(`[seed] Skipping missing local file: ${localPath}`);
    return relativeUrl;
  }

  const filename = path.basename(localPath);
  const storagePath = `${folder}/${filename}`;
  const buffer = fs.readFileSync(localPath);

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, buffer, {
      contentType: getMimeType(localPath),
      upsert: true,
    });

  if (error) {
    console.warn(`[seed] Failed to upload ${localPath}: ${error.message}`);
    return relativeUrl;
  }

  console.log(`[seed] Uploaded ${relativeUrl} -> ${storagePath}`);
  return storagePath;
};

const run = async () => {
  if (!fs.existsSync(dbPath)) {
    console.error('[seed] No backend/db.json found. Nothing to migrate.');
    process.exit(1);
  }

  const supabase = getSupabase();
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));

  // Officials
  for (const o of db.officials || []) {
    const phone = o.headOfFamily?.phone;
    if (!phone) continue;
    const { error } = await supabase.from('officials').upsert(
      {
        id: o.id,
        phone,
        head_of_family: o.headOfFamily || {},
        designation: o.designation || 'Official',
        created_at: o.createdAt || new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw error;
    console.log(`[seed] Upserted official ${o.id}`);
  }

  // Landlords
  for (const l of db.landlords || []) {
    const phone = l.headOfFamily?.phone;
    if (!phone) continue;
    const propertiesList = [];
    for (const p of l.propertiesList || []) {
      propertiesList.push({
        ...p,
        documentUrl: await migrateLocalFile(supabase, p.documentUrl, 'properties'),
      });
    }

    const { error } = await supabase.from('landlords').upsert(
      {
        id: l.id,
        phone,
        head_of_family: l.headOfFamily || {},
        properties_list: propertiesList,
        created_at: l.createdAt || new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw error;
    console.log(`[seed] Upserted landlord ${l.id}`);
  }

  // Families
  for (const f of db.families || []) {
    const documents = {};
    for (const [k, v] of Object.entries(f.documents || {})) {
      documents[k] = await migrateLocalFile(supabase, v, 'families');
    }

    const { error } = await supabase.from('families').upsert(
      {
        id: f.id,
        phone: f.headOfFamily?.phone || null,
        landlord_phone: f.rentalDetails?.landlordPhone || null,
        ward: f.rentalDetails?.ward ? String(f.rentalDetails.ward) : null,
        head_of_family: f.headOfFamily || {},
        rental_details: f.rentalDetails || {},
        members: Array.isArray(f.members) ? f.members : [],
        documents,
        applied_services: Array.isArray(f.appliedServices) ? f.appliedServices : [],
        event_registrations: Array.isArray(f.eventRegistrations) ? f.eventRegistrations : [],
        rental_history: Array.isArray(f.rentalHistory) ? f.rentalHistory : [],
        verification_status: f.verificationStatus || 'In Progress',
        landlord_verification_status: f.landlordVerificationStatus || 'Pending',
        role: f.role || 'migrant',
        created_at: f.createdAt || new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (error) throw error;
    console.log(`[seed] Upserted family ${f.id}`);
  }

  console.log('[seed] Migration complete!');
};

run().catch((err) => {
  console.error('[seed] Failed:', err.message);
  process.exit(1);
});
