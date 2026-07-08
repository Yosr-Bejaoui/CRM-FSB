from agent.models import ReviewResult


SEUIL_ACCEPTE = 70
SEUIL_EN_ETUDE = 40


def qualifier(result) :
    if result.score >= SEUIL_ACCEPTE:
        return "ACCEPTE"
    elif result.score >= SEUIL_EN_ETUDE:
        return "EN_ETUDE"
    else:
        return "REFUSE"


def ajuster_selon_regles(result, grade) :
    score = result.score
    bonus_grades = {
        "Professeur": 5,
        "Maître de Conférences": 3,
    }
    score += bonus_grades.get(grade, 0)
    result.score = min(100, score)
    result.decision = qualifier(result)
    return result
