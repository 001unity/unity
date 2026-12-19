// After adding keys to Vercel > Settings > Env Vars, run: git commit -m "add env" && vercel --prod
import emailjs from '@emailjs/browser';

export async function sendWelcomeEmail(toEmail, fullName, vaultNumber) {
  console.log('EmailJS keys loaded:', !!import.meta.env.VITE_EMAILJS_PUBLIC_KEY);
  try {
    const result = await emailjs.send(
      import.meta.env.VITE_EMAILJS_SERVICE_ID,
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
      {
        to_name:        fullName  || 'Valued Customer',
        to_email:       toEmail,
        account_number: vaultNumber || 'N/A',
      },
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    );
    console.log('[EmailJS] ✅ Welcome email sent:', result.status, result.text);
    return { success: true, result };
  } catch (err) {
    console.error('[EmailJS] ❌ Welcome email failed:', err);
    return { success: false, error: err?.text || err?.message || String(err) };
  }
}

export async function sendOTPEmail(toEmail, fullName, otpCode) {
  console.log('EmailJS keys loaded:', !!import.meta.env.VITE_EMAILJS_PUBLIC_KEY);
  try {
    const result = await emailjs.send(
      import.meta.env.VITE_EMAILJS_SERVICE_ID,
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
      {
        to_name:  fullName || 'Customer',
        to_email: toEmail,
        otp_code: String(otpCode),
      },
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    );
    console.log('[EmailJS] ✅ OTP email sent:', result.status, result.text);
    return { success: true, result };
  } catch (err) {
    console.error('[EmailJS] ❌ OTP email failed:', err);
    return { success: false, error: err?.text || err?.message || String(err) };
  }
}
