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
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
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
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn(`[risk-agent] SMTP not configured — skipping email to ${riskResult.email}`);
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[risk-agent] (dev) Email body that would have been sent to ${riskResult.email}:\n${emailBody}`);
    }
    return { success: false, error: 'SMTP not configured' };
  }

  try {
    const transporter = buildTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@fsb.tn',
      to: riskResult.email,
      subject: 'Un point sur votre suivi pédagogique',
      text: emailBody,
    });
    return { success: true };
  } catch (error) {
    console.error(`[risk-agent] Failed to send email to ${riskResult.email}:`, error.message);

    // Dev convenience: if SMTP isn't configured, don't block the whole flow.
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[risk-agent] (dev) Email body that would have been sent to ${riskResult.email}:\n${emailBody}`);
    }

    return { success: false, error: error.message };
  }
}