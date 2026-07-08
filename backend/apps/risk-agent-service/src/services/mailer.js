// ============================================================
// Mailer — sends the at-risk alert email
// Same SMTP setup pattern as auth-service for consistency.
// ============================================================

import nodemailer from 'nodemailer';

// NOTE: the transporter is created lazily, inside sendRiskAlertEmail(),
// rather than as a module-level constant. ES module imports are resolved
// before index.js's dotenv.config() call runs, so building the transporter
// at the top of this file would freeze process.env.SMTP_USER/SMTP_PASS to
// undefined regardless of what .env contains.
function buildTransporter() {
  const hasSmtpConfig = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

  if (!hasSmtpConfig) {
    throw new Error('SMTP settings are not configured');
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_PORT || '587') === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

/**
 * Sends the at-risk alert email to a single student.
 * Returns { success, error? } instead of throwing, so the
 * caller can keep processing the rest of the batch on failure.
 */
export async function sendRiskAlertEmail(riskResult, emailBody) {
  try {
    const transporter = buildTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@fsb.tn',
      to: riskResult.email,
      subject: 'Un point sur votre suivi pédagogique',
      text: emailBody,
    });
    return { success: true };
  } catch (error) {
    console.error(`[risk-agent] Failed to send email to ${riskResult.email}:`, error.message);

    if (process.env.NODE_ENV !== 'production') {
      console.log(`[risk-agent] (dev) Email body that would have been sent to ${riskResult.email}:\n${emailBody}`);
    }

    return { success: false, error: error.message };
  }
}