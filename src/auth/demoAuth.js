const users = [
  { email: 'admin@fsb.edu.tn', password: 'password123', role: 'ADMIN', name: 'Admin système' },
  { email: 'karim.benali@fsb.edu.tn', password: 'password123', role: 'ENSEIGNANT', name: 'Karim Ben Ali' },
  { email: 'alice.dupont@fsb.edu.tn', password: 'password123', role: 'ETUDIANT', name: 'Alice Dupont' },
  { email: 'salma.trabelsi@fsb.edu.tn', password: 'password123', role: 'AGENT_ADMINISTRATIF', name: 'Salma Trabelsi' },
];

const demoAuth = {
  login: ({ email, password, role }) => {
    const match = users.find((user) => user.email === email && user.password === password);
    if (!match) {
      const error = new Error('Identifiants invalides');
      error.statusCode = 401;
      throw error;
    }

    if (role && match.role !== role) {
      const error = new Error('Ce compte ne correspond pas à ce rôle');
      error.statusCode = 403;
      throw error;
    }

    const token = Buffer.from(JSON.stringify({ id: email, role: match.role, exp: Date.now() + 8 * 60 * 60 * 1000 })).toString('base64');
    return { token, user: { email: match.email, role: match.role, name: match.name } };
  },

  forgotPassword: ({ email }) => {
    const match = users.find((user) => user.email === email);
    if (!match) {
      return { message: 'Si cet e-mail existe, un code de réinitialisation a été envoyé.' };
    }

    return { message: 'Un code de réinitialisation a été envoyé à votre adresse e-mail.' };
  },
};

module.exports = demoAuth;
