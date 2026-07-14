import rateLimit from 'express-rate-limit'

export const copiloteRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Trop de requêtes. Veuillez réessayer dans 15 minutes.',
  standardHeaders: true,
  legacyHeaders: false,
})
