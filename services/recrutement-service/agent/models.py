from pydantic import BaseModel, Field
from typing import Optional


class CandidatInfo(BaseModel):
    nom: str
    prenom: str
    email: str
    telephone: str
    cin: str


class PosteInfo(BaseModel):
    titre: str
    grade: str
    description: Optional[str] = None


class DocumentCandidature(BaseModel):
    type: str
    fichier_url: Optional[str] = None
    date_depot: Optional[str] = None


class CandidatureReview(BaseModel):
    candidature_id: str
    candidat: CandidatInfo
    poste: PosteInfo
    statut_actuel: str
    documents: list[DocumentCandidature] = []
    remarques: Optional[str] = None


class ReviewResult(BaseModel):
    score: int = Field(..., ge=0, le=100)
    decision: str
    commentaire: str
    points_forts: list[str] = []
    points_faibles: list[str] = []


class BatchItem(BaseModel):
    candidature_id: str
    candidat: CandidatInfo
    statut_actuel: str
    documents: list[DocumentCandidature] = []
    remarques: Optional[str] = None


class BatchReviewInput(BaseModel):
    poste: PosteInfo
    candidatures: list[BatchItem]


class ClassementItem(BaseModel):
    rang: int
    candidature_id: str
    score: int = Field(..., ge=0, le=100)
    decision: str
    commentaire: str
    points_forts: list[str] = []
    points_faibles: list[str] = []


class BatchReviewResult(BaseModel):
    classement: list[ClassementItem]
    justification_generale: str


class EmailPayload(BaseModel):
    destinataire: str
    sujet: str
    corps: str
