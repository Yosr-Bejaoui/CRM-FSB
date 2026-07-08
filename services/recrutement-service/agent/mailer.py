import requests
from agent.config import BREVO_API_KEY, BREVO_SENDER_EMAIL, BREVO_SENDER_NAME
from agent.models import EmailPayload


BREVO_URL = "https://api.brevo.com/v3/smtp/email"


def envoyer_email(payload):
    if not BREVO_API_KEY:
        print(f"[mailer] Pas de clé Brevo — email simulé à {payload.destinataire}")
        return True

    headers = {
        "api-key": BREVO_API_KEY,
        "Content-Type": "application/json",
    }
    body = {
        "sender": {"email": BREVO_SENDER_EMAIL, "name": BREVO_SENDER_NAME},
        "to": [{"email": payload.destinataire}],
        "subject": payload.sujet,
        "htmlContent": payload.corps,
    }

    try:
        resp = requests.post(BREVO_URL, json=body, headers=headers, timeout=15)
        resp.raise_for_status()
        return True
    except Exception as e:
        print(f"[mailer] Échec envoi à {payload.destinataire}: {e}")
        return False
