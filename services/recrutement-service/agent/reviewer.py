import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from typing import Optional
from agent.config import GROQ_API_KEY, GROQ_MODEL, GROQ_BASE_URL, AGENT_MAX_RETRIES
from agent.models import CandidatureReview, ReviewResult, BatchReviewInput, BatchReviewResult


import re


def _strip_fences(raw: str) -> str:
    """Strip markdown code fences (```json ... ```) from LLM output."""
    cleaned = raw.strip()
    cleaned = re.sub(r'^```(?:json)?\s*\n?', '', cleaned)
    cleaned = re.sub(r'\n?```\s*$', '', cleaned)
    return cleaned.strip()


SYSTEM_PROMPT = """Tu es un expert en évaluation de candidatures universitaires tunisiennes.
Analyse le dossier fourni (candidat, poste, documents) et produit une évaluation structurée.

Réponds UNIQUEMENT avec un objet JSON valide (sans bloc de code markdown) contenant :
- score (0-100)
- decision ("ACCEPTE", "REFUSE", ou "EN_ETUDE")
- commentaire (analyse détaillée en français, tu DOIS expliquer EXPLICITEMENT pourquoi tu as donné ce score exact, et ajouter un mini-paragraphe expliquant la décision que tu as prise)
- points_forts (liste de chaînes)
- points_faibles (liste de chaînes)"""

BATCH_SYSTEM_PROMPT = """Tu es un expert en recrutement universitaire tunisien.
On te fournit un poste et la liste de TOUS les candidats qui ont postulé.

Ta mission :
1. Analyse chaque dossier en profondeur (remarques, documents fournis, profil du candidat)
2. Compare les candidats entre eux
3. Produis un classement complet du meilleur au moins bon
4. Identifie TOUJOURS un 1er choix, un 2e choix et un 3e choix explicites

Règles importantes :
- Note chaque candidat sur 100 selon son adéquation avec le poste
- Varie les scores : il DOIT y avoir des écarts significatifs pour que le classement ait du sens
- Le 1er choix doit être clairement le meilleur profil
- Justifie chaque position dans le classement
- Ne mets JAMAIS deux candidats exactement au même score

Réponds UNIQUEMENT avec un objet JSON valide contenant :
- classement : liste d'objets, chacun avec :
  - rang (1, 2, 3, ...)
  - candidature_id (string)
  - score (0-100)
  - decision ("ACCEPTE", "REFUSE", "EN_ETUDE")
  - commentaire (analyse détaillée en français justifiant ce rang et ce score)
  - points_forts (liste de chaînes)
  - points_faibles (liste de chaînes)
- justification_generale (string expliquant la logique globale du classement)"""


def _build_prompt(review: CandidatureReview) -> str:
    docs = "\n".join(f"  - {d.type}" for d in review.documents) or "  (aucun)"
    return f"""
Candidature ID : {review.candidature_id}

Candidat :
  Nom     : {review.candidat.nom} {review.candidat.prenom}
  Email   : {review.candidat.email}
  Tél     : {review.candidat.telephone}
  CIN     : {review.candidat.cin}

Poste :
  Titre : {review.poste.titre}
  Grade : {review.poste.grade}
  Descr : {review.poste.description or "—"}

Statut actuel : {review.statut_actuel}

Documents fournis :
{docs}

Remarques : {review.remarques or "—"}
"""


def _build_batch_prompt(batch: BatchReviewInput) -> str:
    lines = []
    for c in batch.candidatures:
        docs = "\n".join(f"      - {d.type}" for d in c.documents) or "(aucun)"
        lines.append(f"""
  --- Candidat {c.candidature_id} ---
  Nom     : {c.candidat.nom} {c.candidat.prenom}
  Email   : {c.candidat.email}
  Tél     : {c.candidat.telephone}
  CIN     : {c.candidat.cin}
  Statut  : {c.statut_actuel}
  Remarques : {c.remarques or "—"}
  Documents :
{docs}
""")
    candidats_str = "\n".join(lines)

    return f"""
Poste :
  Titre : {batch.poste.titre}
  Grade : {batch.poste.grade}
  Descr : {batch.poste.description or "—"}

Liste des candidats à classer :
{candidats_str}
"""


def review_candidature(review: CandidatureReview) -> Optional[ReviewResult]:
    if not GROQ_API_KEY:
        return _fallback_review(review)

    try:
        from openai import OpenAI
        client = OpenAI(api_key=GROQ_API_KEY, base_url=GROQ_BASE_URL)
    except Exception as e:
        print(f"[reviewer] Erreur initialisation OpenAI: {e}", file=sys.stderr)
        return _fallback_review(review)

    for attempt in range(AGENT_MAX_RETRIES):
        try:
            resp = client.chat.completions.create(
                model=GROQ_MODEL,
                max_tokens=1024,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": _build_prompt(review)},
                ],
            )
            raw = resp.choices[0].message.content.strip()
            data = json.loads(_strip_fences(raw))
            return ReviewResult(**data)
        except Exception as e:
            print(f"[reviewer] Tentative {attempt + 1} échouée: {e}", file=sys.stderr)
            if attempt == AGENT_MAX_RETRIES - 1:
                return _fallback_review(review)
            continue

    return None


def batch_review_candidatures(batch: BatchReviewInput) -> Optional[BatchReviewResult]:
    if not GROQ_API_KEY or len(batch.candidatures) == 0:
        return _fallback_batch_review(batch)

    try:
        from openai import OpenAI
        client = OpenAI(api_key=GROQ_API_KEY, base_url=GROQ_BASE_URL)
    except Exception as e:
        print(f"[reviewer] Erreur initialisation OpenAI: {e}", file=sys.stderr)
        return None

    for attempt in range(AGENT_MAX_RETRIES):
        try:
            resp = client.chat.completions.create(
                model=GROQ_MODEL,
                max_tokens=3072,
                messages=[
                    {"role": "system", "content": BATCH_SYSTEM_PROMPT},
                    {"role": "user", "content": _build_batch_prompt(batch)},
                ],
            )
            raw = resp.choices[0].message.content.strip()
            data = json.loads(_strip_fences(raw))
            return BatchReviewResult(**data)
        except Exception as e:
            print(f"[reviewer] Tentative batch {attempt + 1} échouée: {e}", file=sys.stderr)
            if attempt == AGENT_MAX_RETRIES - 1:
                return _fallback_batch_review(batch)
            continue

    return None


def _fallback_review(review: CandidatureReview) -> ReviewResult:
    has_docs = len(review.documents) > 0
    score = 50 if has_docs else 20
    decision = "EN_ETUDE" if has_docs else "INCOMPLET"
    return ReviewResult(
        score=score,
        decision=decision,
        commentaire="Évaluation automatique (Agent IA indisponible). Dossier "
        + ("complet, en attente d'examen." if has_docs else "incomplet."),
        points_forts=[],
        points_faibles=[],
    )


def _fallback_batch_review(batch: BatchReviewInput) -> BatchReviewResult:
    classement = []
    for i, c in enumerate(batch.candidatures):
        score = max(10, 90 - i * 15)
        classement.append({
            "rang": i + 1,
            "candidature_id": c.candidature_id,
            "score": score,
            "decision": "EN_ETUDE" if score >= 40 else "REFUSE",
            "commentaire": f"Classement automatique (Agent IA indisponible). Position #{i+1}.",
            "points_forts": [],
            "points_faibles": [],
        })
    return BatchReviewResult(
        classement=classement,
        justification_generale="Classement de secours généré automatiquement."
    )
