// src/services/emailjs.js — EmailJS browser integration
import emailjs from '@emailjs/browser';

const SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_o5mblv8';
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'cb1KzWDi3j6m0Ebfc';
const WELCOME_TEMPLATE = import.meta.env.VITE_EMAILJS_TEMPLATE_WELCOME || 'template_akdmpei';
const LOGIN_OTP_TEMPLATE = import.meta.env.VITE_EMAILJS_TEMPLATE_LOGIN_OTP || 'template_dyl25h7';
const TRANSFER_OTP_TEMPLATE = import.meta.env.VITE_EMAILJS_TEMPLATE_TRANSFER_OTP || 'template_oypayjv';

// Initialize EmailJS once on load so all sends are authenticated
emailjs.init({ publicKey: PUBLIC_KEY });

/**
 * Sends the welcome / registration email.
 * Template variables: to_name, to_email, account_number
 */
export async function sendWelcomeEmail(toEmail, fullName, vaultNumber) {
  console.log('[EmailJS] Sending welcome email to', toEmail);
  try {
    const result = await emailjs.send(
      SERVICE_ID,
      WELCOME_TEMPLATE,
      {
        to_name:        fullName  || 'Valued Customer',
        to_email:       toEmail,
        email:          toEmail,
        account_number: vaultNumber || 'N/A',
      }
    );
    console.log('[EmailJS] ✅ Welcome email sent:', result.status, result.text);
    return { success: true, result };
  } catch (err) {
    console.error('[EmailJS] ❌ Welcome email failed:', err);
    return { success: false, error: err?.text || err?.message || String(err) };
  }
}

/**
 * Sends the Login OTP verification email.
 * Template variables: to_name, to_email, otp_code
 */
export async function sendLoginOTPEmail(toEmail, fullName, otpCode) {
  console.log('[EmailJS] Sending Login OTP email to', toEmail, '| OTP:', otpCode);
  const expirationTime = new Date(Date.now() + 15 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  try {
    const result = await emailjs.send(
      SERVICE_ID,
      LOGIN_OTP_TEMPLATE,
      {
        to_name:  fullName || 'Customer',
        to_email: toEmail,
        email: toEmail,
        otp_code: String(otpCode),
        passcode: String(otpCode),
        time: expirationTime,
        company_name: 'Unity Trust Bank'
      }
    );
    console.log('[EmailJS] ✅ Login OTP sent:', result.status, result.text);
    return { success: true, result };
  } catch (err) {
    console.error('[EmailJS] ❌ Login OTP failed:', err);
    return { success: false, error: err?.text || err?.message || String(err) };
  }
}

/**
 * Sends the Transfer OTP verification email.
 * Template variables: to_name, to_email, otp_code
 */
export async function sendTransferOTPEmail(toEmail, fullName, otpCode) {
  console.log('[EmailJS] Sending Transfer OTP email to', toEmail, '| OTP:', otpCode);
  const expirationTime = new Date(Date.now() + 15 * 60 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  try {
    const result = await emailjs.send(
      SERVICE_ID,
      TRANSFER_OTP_TEMPLATE,
      {
        to_name:  fullName || 'Customer',
        to_email: toEmail,
        email: toEmail,
        otp_code: String(otpCode),
        passcode: String(otpCode),
        time: expirationTime,
        company_name: 'Unity Trust Bank'
      }
    );
    console.log('[EmailJS] ✅ Transfer OTP sent:', result.status, result.text);
    return { success: true, result };
  } catch (err) {
    console.error('[EmailJS] ❌ Transfer OTP failed:', err);
    return { success: false, error: err?.text || err?.message || String(err) };
  }
}

export async function sendCustomEmail(toEmail, fullName, subject, message) {
  console.log('[EmailJS] Sending custom admin email to', toEmail, '| Subject:', subject);
  try {
    const result = await emailjs.send(
      SERVICE_ID,
      LOGIN_OTP_TEMPLATE, // Reuses default templates or uses custom mapping if available
      {
        to_name: fullName || 'Customer',
        to_email: toEmail,
        email: toEmail,
        otp_code: message,
        passcode: message,
        time: subject,
        company_name: 'Unity Trust Bank'
      }
    );
    console.log('[EmailJS] ✅ Custom email sent:', result.status, result.text);
    return { success: true, result };
  } catch (err) {
    console.error('[EmailJS] ❌ Custom email failed:', err);
    return { success: false, error: err?.text || err?.message || String(err) };
  }
}

