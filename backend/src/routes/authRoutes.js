import express from 'express';
import {
  getSupabase,
  toFamilyDTO,
  toLandlordDTO,
  toOfficialDTO,
} from '../utils/supabase.js';

const router = express.Router();

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes

const findUserByPhoneAndRole = async (phone, role) => {
  const supabase = getSupabase();
  if (role === 'landlord') {
    const { data, error } = await supabase
      .from('landlords')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();
    if (error) throw error;
    return data ? toLandlordDTO(data) : null;
  }

  if (role === 'official') {
    const { data, error } = await supabase
      .from('officials')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();
    if (error) throw error;
    return data ? toOfficialDTO(data) : null;
  }

  const { data, error } = await supabase
    .from('families')
    .select('*')
    .eq('phone', phone)
    .maybeSingle();
  if (error) throw error;
  return data ? toFamilyDTO(data) : null;
};

router.post('/login', async (req, res) => {
  try {
    const { phone, role = 'migrant' } = req.body;
    if (!phone) {
      return res
        .status(400)
        .json({ status: 'error', message: 'Mobile number is required.' });
    }

    const user = await findUserByPhoneAndRole(phone, role);
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'Mobile number not registered. Please register first.',
      });
    }

    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString();

    const supabase = getSupabase();
    const { error: otpError } = await supabase.from('otp_codes').upsert(
      {
        phone,
        role,
        otp,
        expires_at: expiresAt,
      },
      { onConflict: 'phone,role' }
    );
    if (otpError) throw otpError;

    console.log(`OTP for ${phone} (${role}): ${otp}`);

    res.json({
      status: 'success',
      message: 'OTP sent successfully',
      data: { otp }, // Kept for demo/simulation flow
    });
  } catch (error) {
    console.error('[auth/login]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.post('/verify', async (req, res) => {
  try {
    const { phone, otp, role = 'migrant' } = req.body;
    if (!phone || !otp) {
      return res
        .status(400)
        .json({ status: 'error', message: 'Phone and OTP are required.' });
    }

    const supabase = getSupabase();
    const { data: otpRow, error: otpError } = await supabase
      .from('otp_codes')
      .select('otp, expires_at')
      .eq('phone', phone)
      .eq('role', role)
      .maybeSingle();

    if (otpError) throw otpError;

    const isExpired =
      !otpRow || new Date(otpRow.expires_at).getTime() < Date.now();
    if (isExpired || otpRow.otp !== String(otp)) {
      if (otpRow && isExpired) {
        await supabase
          .from('otp_codes')
          .delete()
          .eq('phone', phone)
          .eq('role', role);
      }
      return res.status(400).json({
        status: 'error',
        message: isExpired ? 'OTP expired. Please request a new one.' : 'Invalid OTP',
      });
    }

    await supabase
      .from('otp_codes')
      .delete()
      .eq('phone', phone)
      .eq('role', role);

    const user = await findUserByPhoneAndRole(phone, role);
    if (!user) {
      return res
        .status(404)
        .json({ status: 'error', message: 'User account not found.' });
    }

    res.json({
      status: 'success',
      message: 'Login successful',
      data: { ...user, role },
    });
  } catch (error) {
    console.error('[auth/verify]', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

export default router;
