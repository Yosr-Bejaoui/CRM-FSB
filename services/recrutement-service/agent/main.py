import sys, os, json

sys.stdin.reconfigure(encoding='utf-8')
sys.stdout.reconfigure(encoding='utf-8')

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from agent.models import CandidatureReview, ReviewResult, EmailPayload, BatchReviewInput
from agent.reviewer import review_candidature, batch_review_candidatures
from agent.qualifier import qualifier, ajuster_selon_regles
from agent.mailer import envoyer_email


def build_email(result, review):
    destinataire = review.candidat.email
    nom = f"{review.candidat.prenom} {review.candidat.nom}"
    sujet = f"Décision concernant votre candidature - {review.poste.titre}"

    base_html = """
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #eaeaec; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
        <div style="background-color: {header_bg}; padding: 25px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600; letter-spacing: -0.5px;">Portail des Candidatures</h1>
        </div>
        <div style="padding: 35px; color: #333333; line-height: 1.6; font-size: 16px;">
            <p style="font-size: 18px; color: #111111; margin-top: 0;">Bonjour <strong>{nom}</strong>,</p>
            {content}
            <div style="margin-top: 35px; padding-top: 25px; border-top: 1px solid #eeeeee;">
                <p style="font-size: 14px; color: #666666; margin: 0;">Cordialement,<br><strong style="color: #333333;">L'équipe de recrutement universitaire</strong></p>
            </div>
        </div>
        <div style="background-color: #f9f9f9; padding: 15px; text-align: center; border-top: 1px solid #eaeaec;">
            <p style="font-size: 12px; color: #999999; margin: 0;">Ceci est un message automatique, merci de ne pas y répondre.</p>
        </div>
    </div>
    """

    if result.decision == "ACCEPTE":
        header_bg = "#10b981"
        content = f"""
            <p>Nous avons le grand plaisir de vous informer que votre candidature au poste de <strong style="color: #111111;">{review.poste.titre}</strong> a été <strong>retenue</strong>.</p>
            <div style="background-color: #ecfdf5; border-left: 4px solid #10b981; padding: 20px; margin: 25px 0; border-radius: 0 6px 6px 0;">
                <p style="margin: 0 0 12px 0; color: #065f46; font-size: 18px;"><strong>Score d'évaluation : {result.score}/100</strong></p>
                <p style="margin: 0; color: #065f46; font-size: 14px; line-height: 1.6;">{result.commentaire}</p>
            </div>
            <p>Félicitations pour cette réussite. Nous vous contacterons très prochainement pour la suite des démarches.</p>
        """
    elif result.decision == "REFUSE":
        header_bg = "#4f46e5"
        content = f"""
            <p>Nous tenons tout d'abord à vous remercier pour l'intérêt que vous avez porté au poste de <strong style="color: #111111;">{review.poste.titre}</strong> et pour le temps consacré à la préparation de votre dossier.</p>
            <p>Après une étude attentive, nous ne sommes malheureusement pas en mesure de donner une suite favorable à votre candidature pour le moment.</p>
            <div style="background-color: #f8fafc; border-left: 4px solid #94a3b8; padding: 20px; margin: 25px 0; border-radius: 0 6px 6px 0;">
                <p style="margin: 0 0 12px 0; color: #334155;"><strong>Retour d'évaluation ({result.score}/100) :</strong></p>
                <p style="margin: 0; color: #475569; font-size: 14px; line-height: 1.6;">{result.commentaire}</p>
            </div>
            <p>Nous vous souhaitons une excellente continuation dans vos projets académiques et professionnels.</p>
        """
    else:
        header_bg = "#f59e0b"
        content = f"""
            <p>Nous vous informons que votre candidature au poste de <strong style="color: #111111;">{review.poste.titre}</strong> est actuellement <strong>en cours d'examen</strong>.</p>
            <div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 20px; margin: 25px 0; border-radius: 0 6px 6px 0;">
                <p style="margin: 0; color: #b45309; font-size: 14px; line-height: 1.6;">Votre dossier est en cours de traitement par notre comité de recrutement. Une décision définitive vous sera communiquée prochainement.</p>
            </div>
            <p>Nous vous remercions pour votre patience.</p>
        """

    corps = base_html.format(header_bg=header_bg, nom=nom, content=content)
    return EmailPayload(destinataire=destinataire, sujet=sujet, corps=corps)


def handle_individual(data):
    send_email = data.pop("_send_email", False)
    forced_decision = data.pop("_decision", None)
    forced_score = data.pop("_score", None)

    review = CandidatureReview(**data)

    if forced_decision and forced_score is not None:
        result = ReviewResult(
            score=forced_score,
            decision=forced_decision,
            commentaire=review.remarques or "",
            points_forts=[],
            points_faibles=[],
        )
    else:
        result = review_candidature(review)
        if result is None:
            print(json.dumps({"error": "Évaluation impossible"}))
            sys.exit(1)
        result.decision = qualifier(result)
        result = ajuster_selon_regles(result, review.poste.grade)

    if send_email:
        email = build_email(result, review)
        envoye = envoyer_email(email)
    else:
        envoye = False

    output = result.model_dump()
    output["email_envoye"] = envoye
    if send_email and envoye:
        email = build_email(result, review)
        output["destinataire"] = email.destinataire

    print(json.dumps(output, ensure_ascii=False, default=str))


def handle_batch(data):
    batch_input = BatchReviewInput(**data)
    batch_result = batch_review_candidatures(batch_input)
    if batch_result is None:
        print(json.dumps({"error": "Évaluation par lots impossible"}))
        sys.exit(1)
    print(json.dumps(batch_result.model_dump(), ensure_ascii=False, default=str))


def main():
    raw = sys.stdin.read()
    data = json.loads(raw)

    mode = data.pop("_mode", "individual")

    if mode == "batch":
        handle_batch(data)
    else:
        handle_individual(data)


if __name__ == "__main__":
    main()
