import mongoose from 'mongoose';
import Poste from '../models/poste.js';
import Candidature from '../models/candidature.js';
import EvaluationResult from '../models/evaluationResult.js';
import { evaluateBatch, sendEmail } from '../services/agentService.js';

const isValidID = (id) => mongoose.Types.ObjectId.isValid(id);

export const getPostes = async (req, res) => {
  try {
    const postes = await Poste.find();
    res.json(postes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPoste = async (req, res) => {
  try {
    const newPoste = await Poste.create(req.body);
    res.status(201).json(newPoste);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};

export const getPosteByID = async (req, res) => {
  try {
    const { posteID } = req.params;
    if (!isValidID(posteID))
      return res.status(400).json({ message: 'ID de poste invalide' });

    const poste = await Poste.findById(posteID);
    if (!poste) return res.status(404).json({ message: 'Poste introuvable' });

    res.json(poste);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePosteByID = async (req, res) => {
  try {
    const { posteID } = req.params;
    if (!isValidID(posteID))
      return res.status(400).json({ message: 'ID de poste invalide' });

    const updatedPoste = await Poste.findByIdAndUpdate(posteID, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedPoste)
      return res.status(404).json({ message: 'Poste introuvable' });

    res.json(updatedPoste);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePosteByID = async (req, res) => {
  try {
    const { posteID } = req.params;
    if (!isValidID(posteID))
      return res.status(400).json({ message: 'ID de poste invalide' });

    const poste = await Poste.findByIdAndDelete(posteID);
    if (!poste) return res.status(404).json({ message: 'Poste introuvable' });

    await Candidature.deleteMany({ poste: posteID });

    res.json({ message: 'Poste supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getCandidaturesByPoste = async (req, res) => {
  try {
    const { posteID } = req.params;
    if (!isValidID(posteID))
      return res.status(400).json({ message: 'ID de poste invalide' });

    const candidatures = await Candidature.find({ poste: posteID })
      .populate('candidat', '-motDePasse')
      .populate('documents');

    res.json(candidatures);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ─── Agent : Clôturer un poste (évaluation par lots) ─── */

export const cloturerPoste = async (req, res) => {
  try {
    const { posteID } = req.params;
    if (!isValidID(posteID))
      return res.status(400).json({ message: 'ID de poste invalide' });

    const poste = await Poste.findById(posteID);
    if (!poste) return res.status(404).json({ message: 'Poste introuvable' });

    const candidatures = await Candidature.find({ poste: posteID })
      .populate('candidat', '-motDePasse')
      .populate('documents')
      .populate('poste');

    if (!candidatures.length) {
      return res.status(400).json({ message: 'Aucune candidature à évaluer' });
    }

    await EvaluationResult.deleteMany({ poste: posteID });

    /* Envoyer TOUS les candidats à l'agent pour classement */
    const batchInput = {
      poste: {
        titre: poste.titre || '',
        grade: poste.grade || '',
        description: poste.description || '',
      },
      candidatures: candidatures.map(c => {
        const cand = c.candidat;
        return {
          candidature_id: c._id.toString(),
          candidat: {
            nom: cand?.nom || '',
            prenom: cand?.prenom || '',
            email: cand?.email || '',
            telephone: cand?.telephone || '',
            cin: cand?.CIN || '',
          },
          statut_actuel: c.statut || 'NOUVEAU',
          documents: (c.documents || []).map(d => ({
            type: d.type || '',
            fichier_url: d.fichierURL || null,
            date_depot: d.dateDepot || null,
          })),
          remarques: c.remarques || '',
        };
      }),
    };

    const agentResult = await evaluateBatch(batchInput);

    if (!agentResult || agentResult.error || !agentResult.classement) {
      /* Fallback : classement simple par ordre de candidature */
      const fallbackResults = candidatures.map((c, i) => ({
        poste: posteID,
        candidature: c._id,
        candidat: c.candidat?._id,
        score: Math.max(10, 70 - i * 10),
        decision: i === 0 ? 'ACCEPTE' : i < 3 ? 'EN_ETUDE' : 'REFUSE',
        commentaire: agentResult?.error || 'Classement de secours',
        pointsForts: [],
        pointsFaibles: [],
        emailEnvoye: false,
        rang: i + 1,
        estChoisi: i < 3,
      }));
      await EvaluationResult.insertMany(fallbackResults);
      await Poste.findByIdAndUpdate(posteID, { statut: false });
      const saved = await EvaluationResult.find({ poste: posteID })
        .populate('candidature')
        .populate('candidat', '-motDePasse')
        .sort({ score: -1 });
      return res.status(200).json(saved);
    }

    /* Enregistrer les résultats classés par l'agent */
    const results = agentResult.classement.map(item => {
      const c = candidatures.find(c => c._id.toString() === item.candidature_id);
      return {
        poste: posteID,
        candidature: c?._id,
        candidat: c?.candidat?._id,
        score: item.score ?? 0,
        decision: item.decision || 'EN_ETUDE',
        commentaire: item.commentaire || '',
        pointsForts: item.points_forts || [],
        pointsFaibles: item.points_faibles || [],
        emailEnvoye: false,
        rang: item.rang,
        estChoisi: item.rang <= 3,
      };
    });

    await EvaluationResult.insertMany(results);
    await Poste.findByIdAndUpdate(posteID, { statut: false });

    const saved = await EvaluationResult.find({ poste: posteID })
      .populate('candidature')
      .populate('candidat', '-motDePasse')
      .sort({ score: -1 });

    res.status(200).json(saved);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getResultats = async (req, res) => {
  try {
    const { posteID } = req.params;
    if (!isValidID(posteID))
      return res.status(400).json({ message: 'ID de poste invalide' });

    const results = await EvaluationResult.find({ poste: posteID })
      .populate('candidature')
      .populate('candidat', '-motDePasse')
      .sort({ score: -1 });

    res.status(200).json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const envoyerEmails = async (req, res) => {
  try {
    const { posteID } = req.params;
    if (!isValidID(posteID))
      return res.status(400).json({ message: 'ID de poste invalide' });

    const results = await EvaluationResult.find({ poste: posteID })
      .populate({
        path: 'candidature',
        populate: { path: 'poste' },
      })
      .populate('candidat', '-motDePasse');

    let sent = 0;

    for (const r of results) {
      const cand = r.candidat;
      const poste = r.candidature?.poste;
      if (!cand || !poste) continue;

      const input = {
        candidature_id: r.candidature._id.toString(),
        candidat: {
          nom: cand.nom || '',
          prenom: cand.prenom || '',
          email: cand.email || '',
          telephone: cand.telephone || '',
          cin: cand.CIN || '',
        },
        poste: {
          titre: poste.titre || '',
          grade: poste.grade || '',
          description: poste.description || '',
        },
        statut_actuel: r.decision,
        documents: [],
        remarques: r.commentaire || '',
        _decision: r.decision,
        _score: r.score,
      };

      const agentResult = await sendEmail(input);

      if (agentResult?.email_envoye) {
        r.emailEnvoye = true;
        await r.save();
        sent++;
      }
    }

    if (sent > 0) {
      await Poste.findByIdAndUpdate(posteID, { statut: false });
    }

    res.status(200).json({ envoye: sent, total: results.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
