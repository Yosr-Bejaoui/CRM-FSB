// ============================================================
// Groq Client — drafts the at-risk email body
// ============================================================
// Groq's role here is narrow on purpose: turn a risk result into
// a supportive, non-alarming email. It does NOT decide who is at
// risk (riskEngine.js already did that). If Groq fails or the API
// key isn't set, we fall back to a static template so the agent
// still sends *something* useful rather than failing silently.
// ============================================================

import Groq from 'groq-sdk';

const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

let groqClient = null;
function getClient() {
  if (!process.env.GROQ_API_KEY) return null;
  if (!groqClient) {
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groqClient;
}

function buildPrompt(riskResult) {
  const reasonLines = riskResult.reasons.map((r) => `- ${r.detail}`).join('\n');

  return `Tu es un conseiller pédagogique bienveillant. Rédige un email court (120-180 mots) ` +
    `adressé directement à un·e étudiant·e nommé·e ${riskResult.prenom} ${riskResult.nom}. ` +
    `L'objectif est de l'informer, avec empathie et sans ton alarmiste ou culpabilisant, que son ` +
    `suivi pédagogique montre des signaux qui méritent attention. Voici les signaux détectés :\n` +
    `${reasonLines}\n\n` +
    `L'email doit :\n` +
    `- s'adresser à l'étudiant·e par son prénom\n` +
    `- rester encourageant et orienté solution (proposer de contacter un enseignant ou le service pédagogique)\n` +
    `- éviter le jargon administratif froid\n` +
    `- se terminer par une signature "L'équipe pédagogique FSB"\n` +
    `Réponds uniquement avec le corps de l'email, sans objet, sans préambule.`;
}

function fallbackEmailBody(riskResult) {
  const reasonLines = riskResult.reasons.map((r) => `- ${r.detail}`).join('\n');
  return `Bonjour ${riskResult.prenom},\n\n` +
    `Nous avons remarqué quelques points dans votre suivi pédagogique qui méritent votre attention :\n` +
    `${reasonLines}\n\n` +
    `N'hésitez pas à contacter votre enseignant ou le service pédagogique si vous avez besoin de soutien. ` +
    `Nous sommes là pour vous aider à reprendre confiance dans votre parcours.\n\n` +
    `Cordialement,\nL'équipe pédagogique FSB`;
}

/**
 * Generates the email body for a flagged student.
 * Always resolves — never throws — so a Groq failure can't crash the run.
 */
export async function generateRiskEmailBody(riskResult) {
  const client = getClient();

  if (!client) {
    console.warn('[risk-agent] GROQ_API_KEY not set — using fallback email template');
    return fallbackEmailBody(riskResult);
  }

  try {
    const completion = await Promise.race([
      client.chat.completions.create({
        model: GROQ_MODEL,
        messages: [{ role: 'user', content: buildPrompt(riskResult) }],
        temperature: 0.6,
        max_tokens: 400,
      }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Groq timeout')), 10000)),
    ]);

    const text = completion.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error('Empty response from Groq');
    return text;
  } catch (error) {
    console.error('[risk-agent] Groq generation failed, using fallback template:', error.message);
    return fallbackEmailBody(riskResult);
  }
}
