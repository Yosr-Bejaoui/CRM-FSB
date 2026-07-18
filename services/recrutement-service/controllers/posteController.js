import prisma from '../config/db.js';
import { evaluateBatch, sendEmail } from '../services/agentService.js';

export const getPostes = async (req, res) => {
  try {
    const postes = await prisma.poste.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(postes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPoste = async (req, res) => {
  try {
    const newPoste = await prisma.poste.create({ data: req.body });
    res.status(201).json(newPoste);
  } catch (error) {
    res.status(409).json({ message: error.message });
  }
};

export const getPosteByID = async (req, res) => {
  try {
    const { posteID } = req.params;

    const poste = await prisma.poste.findUnique({ where: { id: posteID } });
    if (!poste) return res.status(404).json({ message: 'Poste introuvable' });

    res.json(poste);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePosteByID = async (req, res) => {
  try {
    const { posteID } = req.params;

    const updatedPoste = await prisma.poste.update({
      where: { id: posteID },
      data: req.body
    });

    res.json(updatedPoste);
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Poste introuvable' });
    }
    res.status(500).json({ message: error.message });
  }
};

export const deletePosteByID = async (req, res) => {
  try {
    const { posteID } = req.params;

    // Delete related candidatures and their docs first
    const candidatures = await prisma.candidature.findMany({
      where: { posteId: posteID },
      select: { id: true }
    });
    for (const c of candidatures) {
      await prisma.docCandidature.deleteMany({ where: { candidatureId: c.id } });
    }
    await prisma.evaluationResult.deleteMany({ where: { posteId: posteID } });
    await prisma.candidature.deleteMany({ where: { posteId: posteID } });

    await prisma.poste.delete({ where: { id: posteID } });

    res.json({ message: 'Poste supprimé avec succès' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Poste introuvable' });
    }
    res.status(500).json({ message: error.message });
  }
};

export const getCandidaturesByPoste = async (req, res) => {
  try {
    const { posteID } = req.params;

    const candidatures = await prisma.candidature.findMany({
      where: { posteId: posteID },
      include: {
        candidat: true,
        documents: true
      }
    });

    // Remove motDePasse
    const safe = candidatures.map(c => {
      if (c.candidat) {
        const { motDePasse, ...rest } = c.candidat;
        return { ...c, candidat: rest };
      }
      return c;
    });

    res.json(safe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* ─── Agent : Clôturer un poste (évaluation par lots) ─── */

export const cloturerPoste = async (req, res) => {
  try {
    const { posteID } = req.params;

    const poste = await prisma.poste.findUnique({ where: { id: posteID } });
    if (!poste) return res.status(404).json({ message: 'Poste introuvable' });

    const candidatures = await prisma.candidature.findMany({
      where: { posteId: posteID },
      include: {
        candidat: true,
        documents: true,
        poste: true
      }
    });

    if (!candidatures.length) {
      return res.status(400).json({ message: 'Aucune candidature à évaluer' });
    }

    await prisma.evaluationResult.deleteMany({ where: { posteId: posteID } });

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
          candidature_id: c.id,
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
      const fallbackData = candidatures.map((c, i) => ({
        posteId: posteID,
        candidatureId: c.id,
        candidatId: c.candidat?.id,
        score: Math.max(10, 70 - i * 10),
        decision: i === 0 ? 'ACCEPTE' : i < 3 ? 'EN_ETUDE' : 'REFUSE',
        commentaire: agentResult?.error || 'Classement de secours',
        pointsForts: [],
        pointsFaibles: [],
        emailEnvoye: false,
        rang: i + 1,
        estChoisi: i < 3,
      }));

      for (const data of fallbackData) {
        await prisma.evaluationResult.create({ data });
      }

      await prisma.poste.update({ where: { id: posteID }, data: { statut: false } });

      const saved = await prisma.evaluationResult.findMany({
        where: { posteId: posteID },
        include: { candidature: true, candidat: true },
        orderBy: { score: 'desc' }
      });
      return res.status(200).json(saved);
    }

    /* Enregistrer les résultats classés par l'agent */
    for (const item of agentResult.classement) {
      const c = candidatures.find(c => c.id === item.candidature_id);
      await prisma.evaluationResult.create({
        data: {
          posteId: posteID,
          candidatureId: c?.id,
          candidatId: c?.candidat?.id,
          score: item.score ?? 0,
          decision: item.decision || 'EN_ETUDE',
          commentaire: item.commentaire || '',
          pointsForts: item.points_forts || [],
          pointsFaibles: item.points_faibles || [],
          emailEnvoye: false,
          rang: item.rang,
          estChoisi: item.rang <= 3,
        }
      });
    }

    await prisma.poste.update({ where: { id: posteID }, data: { statut: false } });

    const saved = await prisma.evaluationResult.findMany({
      where: { posteId: posteID },
      include: { candidature: true, candidat: true },
      orderBy: { score: 'desc' }
    });

    res.status(200).json(saved);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getResultats = async (req, res) => {
  try {
    const { posteID } = req.params;

    const results = await prisma.evaluationResult.findMany({
      where: { posteId: posteID },
      include: { candidature: true, candidat: true },
      orderBy: { score: 'desc' }
    });

    // Remove motDePasse
    const safe = results.map(r => {
      if (r.candidat) {
        const { motDePasse, ...rest } = r.candidat;
        return { ...r, candidat: rest };
      }
      return r;
    });

    res.status(200).json(safe);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const envoyerEmails = async (req, res) => {
  try {
    const { posteID } = req.params;

    const results = await prisma.evaluationResult.findMany({
      where: { posteId: posteID },
      include: {
        candidature: {
          include: { poste: true }
        },
        candidat: true
      }
    });

    let sent = 0;

    for (const r of results) {
      const cand = r.candidat;
      const poste = r.candidature?.poste;
      if (!cand || !poste) continue;

      const input = {
        candidature_id: r.candidature.id,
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
        await prisma.evaluationResult.update({
          where: { id: r.id },
          data: { emailEnvoye: true }
        });
        sent++;
      }
    }

    if (sent > 0) {
      await prisma.poste.update({ where: { id: posteID }, data: { statut: false } });
    }

    res.status(200).json({ envoye: sent, total: results.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
