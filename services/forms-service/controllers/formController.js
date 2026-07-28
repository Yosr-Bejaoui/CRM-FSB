import Form from '../models/Form.js';

export const getForms = async (req, res) => {
  try {
    const { categorie, statut } = req.query;
    const filter = {};
    if (categorie) filter.categorie = categorie;
    if (statut) filter.statut = statut;
    const forms = await Form.find(filter).sort({ createdAt: -1 });
    res.json(forms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getFormById = async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ message: 'Formulaire introuvable' });
    res.json(form);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createForm = async (req, res) => {
  try {
    const form = await Form.create(req.body);
    res.status(201).json(form);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateForm = async (req, res) => {
  try {
    const form = await Form.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!form) return res.status(404).json({ message: 'Formulaire introuvable' });
    res.json(form);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteForm = async (req, res) => {
  try {
    const form = await Form.findByIdAndDelete(req.params.id);
    if (!form) return res.status(404).json({ message: 'Formulaire introuvable' });
    res.json({ message: 'Formulaire supprimé' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const submitFormResponse = async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ message: 'Formulaire introuvable' });
    if (form.statut !== 'publie') return res.status(400).json({ message: 'Ce formulaire n\'est pas ouvert' });

    form.responses.push({
      respondentId: req.body.respondentId || 'anonymous',
      respondentEmail: req.body.respondentEmail || '',
      answers: req.body.answers,
    });
    await form.save();
    res.status(201).json({ message: 'Réponse enregistrée' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getFormStats = async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ message: 'Formulaire introuvable' });

    const totalResponses = form.responses.length;
    const fieldStats = form.fields.map((field) => {
      const answers = form.responses.map((r) => r.answers?.[field.label]).filter(Boolean);
      if (['select', 'radio', 'multiselect', 'checkbox'].includes(field.type)) {
        const counts = {};
        answers.forEach((a) => {
          const vals = Array.isArray(a) ? a : [a];
          vals.forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
        });
        return { label: field.label, type: field.type, counts, total: answers.length };
      }
      if (field.type === 'rating') {
        const avg = answers.length ? answers.reduce((s, v) => s + Number(v), 0) / answers.length : 0;
        return { label: field.label, type: field.type, average: Math.round(avg * 10) / 10, total: answers.length };
      }
      return { label: field.label, type: field.type, total: answers.length };
    });

    res.json({ titre: form.titre, categorie: form.categorie, totalResponses, fieldStats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
