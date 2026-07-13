const express = require('express');
const authService = require('../auth/authService');

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ 
        status: 400,
        message: 'Email et mot de passe requis' 
      });
    }

    const result = await authService.login(email, password);
    res.json({
      status: 200,
      message: 'Connexion réussie',
      data: result
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ 
      status: error.statusCode || 500,
      message: error.message 
    });
  }
});

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    const result = await authService.forgotPassword(email);
    res.json({
      status: 200,
      message: result.message,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      status: 500,
      message: error.message
    });
  }
});

module.exports = router;
