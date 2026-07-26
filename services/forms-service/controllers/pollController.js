import Poll from '../models/Poll.js';

export const getPolls = async (req, res) => {
  try {
    const { cible, statut } = req.query;
    const filter = {};
    if (cible) filter.cible = cible;
    if (statut) filter.statut = statut;
    const polls = await Poll.find(filter).sort({ createdAt: -1 });
    res.json(polls);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPollById = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: 'Sondage introuvable' });
    res.json(poll);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPoll = async (req, res) => {
  try {
    const poll = await Poll.create(req.body);
    res.status(201).json(poll);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updatePoll = async (req, res) => {
  try {
    const poll = await Poll.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!poll) return res.status(404).json({ message: 'Sondage introuvable' });
    res.json(poll);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deletePoll = async (req, res) => {
  try {
    const poll = await Poll.findByIdAndDelete(req.params.id);
    if (!poll) return res.status(404).json({ message: 'Sondage introuvable' });
    res.json({ message: 'Sondage supprimé' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const submitPollResponse = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: 'Sondage introuvable' });
    if (poll.statut !== 'actif') return res.status(400).json({ message: 'Ce sondage n\'est pas actif' });

    poll.responses.push({
      respondentId: req.body.respondentId || 'anonymous',
      respondentEmail: poll.anonymous ? '' : (req.body.respondentEmail || ''),
      answers: req.body.answers,
    });
    await poll.save();
    res.status(201).json({ message: 'Réponse enregistrée' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getPollStats = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: 'Sondage introuvable' });

    const totalResponses = poll.responses.length;
    const questionStats = poll.questions.map((q, idx) => {
      const answers = poll.responses.map((r) => r.answers?.[idx]).filter(Boolean);

      if (q.type === 'single' || q.type === 'multiple') {
        const counts = {};
        answers.forEach((a) => {
          const vals = Array.isArray(a) ? a : [a];
          vals.forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
        });
        return { text: q.text, type: q.type, counts, total: answers.length };
      }
      if (q.type === 'rating') {
        const nums = answers.map(Number).filter((n) => !isNaN(n));
        const avg = nums.length ? nums.reduce((s, v) => s + v, 0) / nums.length : 0;
        return { text: q.text, type: q.type, average: Math.round(avg * 10) / 10, total: nums.length };
      }
      return { text: q.text, type: q.type, total: answers.length };
    });

    res.json({ titre: poll.titre, cible: poll.cible, totalResponses, questionStats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
