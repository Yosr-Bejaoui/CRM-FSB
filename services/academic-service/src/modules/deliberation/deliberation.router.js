import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Calculer la délibération (Moyenne et Mention) pour un étudiant
router.post('/calculer', async (req, res) => {
  try {
    const { etudiantId, semestre, anneeUniversitaire } = req.body;

    // Récupérer l'étudiant
    const student = await prisma.student.findUnique({
      where: { id: etudiantId },
    });
    if (!student) return res.status(404).json({ error: 'Étudiant non trouvé' });

    // Récupérer toutes les notes de l'étudiant pour ce semestre
    const notes = await prisma.note.findMany({
      where: {
        etudiantId,
        semestre,
        anneeUniversitaire
      },
      include: {
        cours: {
          include: {
            module: {
              include: {
                uniteEnseignement: true
              }
            }
          }
        }
      }
    });

    // Note: Dans un vrai système, on ferait la moyenne pondérée par UE.
    // Simplification : On fait la moyenne des UE en utilisant le coefficient.
    
    let totalPoints = 0;
    let totalCoeffs = 0;
    let totalCredits = 0;

    notes.forEach(note => {
      const coeff = note.cours.module?.uniteEnseignement?.coefficient || 1;
      const credit = note.cours.module?.uniteEnseignement?.credits || 3;
      
      totalPoints += note.valeur * coeff;
      totalCoeffs += coeff;
      
      // Si la moyenne du module/UE est >= 10, il acquiert les crédits
      if (note.valeur >= 10) {
        totalCredits += credit;
      }
    });

    const moyenne = totalCoeffs > 0 ? (totalPoints / totalCoeffs) : 0;
    
    let mention = 'Refusé';
    if (moyenne >= 16) mention = 'Très Bien';
    else if (moyenne >= 14) mention = 'Bien';
    else if (moyenne >= 12) mention = 'Assez Bien';
    else if (moyenne >= 10) mention = 'Passable';

    const resultat = await prisma.resultatDeliberation.create({
      data: {
        etudiantId,
        semestre,
        anneeUniversitaire,
        moyenne,
        creditsAcquis: totalCredits,
        mention
      }
    });

    res.status(200).json(resultat);
  } catch (error) {
    console.error('Erreur délibération:', error);
    res.status(500).json({ error: 'Erreur lors du calcul de la délibération' });
  }
});

// Récupérer les délibérations
router.get('/', async (req, res) => {
  try {
    const resultats = await prisma.resultatDeliberation.findMany({
      include: { student: true }
    });
    res.status(200).json(resultats);
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la récupération' });
  }
});

export default router;
