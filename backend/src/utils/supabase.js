import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const rawSecretKey =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabaseSecretKey =
  rawSecretKey && !rawSecretKey.includes('REPLACE_WITH') ? rawSecretKey : null;

export const STORAGE_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET || 'migrant-documents';

if (!supabaseUrl || !supabaseSecretKey) {
  console.warn(
    '[supabase] Missing SUPABASE_URL or SUPABASE_SECRET_KEY. Set them in backend/.env or host environment variables before handling API requests.'
  );
}

// Placeholder values allow the server to boot cleanly for health checks while surfacing clear errors on DB calls
export const supabaseAdmin =
  supabaseUrl && supabaseSecretKey
    ? createClient(supabaseUrl, supabaseSecretKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      })
    : null;

export const getSupabase = () => {
  if (!supabaseAdmin) {
    throw new Error(
      'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY in environment variables.'
    );
  }
  return supabaseAdmin;
};

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.pdf']);

export const uploadToStorage = async (file, folder = 'families') => {
  const supabase = getSupabase();
  const originalExt = path.extname(file.originalname || '').toLowerCase();
  const ext = ALLOWED_EXTENSIONS.has(originalExt) ? originalExt : '';
  const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
  const storagePath = `${folder}/${uniqueName}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, file.buffer, {
      contentType: file.mimetype || 'application/octet-stream',
      upsert: false,
    });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  return storagePath;
};

const SIGNED_URL_TTL_SECONDS = 60 * 60; // 1 hour

export const resolveSignedUrl = async (value) => {
  if (!value || typeof value !== 'string') return value;
  if (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('/uploads/')
  ) {
    return value;
  }

  const supabase = getSupabase();
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(value, SIGNED_URL_TTL_SECONDS);

  if (error || !data?.signedUrl) {
    console.warn(`[supabase] Failed to sign URL for ${value}:`, error?.message);
    return value;
  }

  return data.signedUrl;
};

const resolveDocumentsObject = async (docs) => {
  if (!docs || typeof docs !== 'object') return {};
  const entries = await Promise.all(
    Object.entries(docs).map(async ([key, val]) => [
      key,
      await resolveSignedUrl(val),
    ])
  );
  return Object.fromEntries(entries);
};

export const toFamilyDTO = async (row, resolveDocs = true) => {
  if (!row) return null;

  const documents = resolveDocs
    ? await resolveDocumentsObject(row.documents)
    : row.documents || {};

  const rentalHistory = Array.isArray(row.rental_history)
    ? resolveDocs
      ? await Promise.all(
          row.rental_history.map(async (entry) => ({
            ...entry,
            documents: await resolveDocumentsObject(entry.documents),
          }))
        )
      : row.rental_history
    : [];

  return {
    id: row.id,
    headOfFamily: row.head_of_family || {},
    rentalDetails: row.rental_details || {},
    members: Array.isArray(row.members) ? row.members : [],
    documents,
    appliedServices: Array.isArray(row.applied_services)
      ? row.applied_services
      : [],
    eventRegistrations: Array.isArray(row.event_registrations)
      ? row.event_registrations
      : [],
    rentalHistory,
    verificationStatus: row.verification_status || 'In Progress',
    landlordVerificationStatus: row.landlord_verification_status || 'Pending',
    role: row.role || 'migrant',
    createdAt: row.created_at,
  };
};

export const toLandlordDTO = async (row, resolveDocs = true) => {
  if (!row) return null;

  const propertiesList = Array.isArray(row.properties_list)
    ? resolveDocs
      ? await Promise.all(
          row.properties_list.map(async (prop) => ({
            ...prop,
            documentUrl: await resolveSignedUrl(prop.documentUrl),
          }))
        )
      : row.properties_list
    : [];

  return {
    id: row.id,
    headOfFamily: row.head_of_family || {},
    propertiesList,
    createdAt: row.created_at,
  };
};

export const toOfficialDTO = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    headOfFamily: row.head_of_family || {},
    designation: row.designation || 'Official',
    createdAt: row.created_at,
  };
};

export const findPhoneAcrossCollections = async (phone) => {
  const supabase = getSupabase();
  const [familyRes, landlordRes, officialRes] = await Promise.all([
    supabase.from('families').select('id').eq('phone', phone).maybeSingle(),
    supabase.from('landlords').select('id').eq('phone', phone).maybeSingle(),
    supabase.from('officials').select('id').eq('phone', phone).maybeSingle(),
  ]);

  if (familyRes.error) throw familyRes.error;
  if (landlordRes.error) throw landlordRes.error;
  if (officialRes.error) throw officialRes.error;

  return {
    inFamilies: Boolean(familyRes.data),
    inLandlords: Boolean(landlordRes.data),
    inOfficials: Boolean(officialRes.data),
  };
};
