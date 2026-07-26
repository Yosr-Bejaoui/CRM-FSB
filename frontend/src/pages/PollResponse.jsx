import { useState, useEffect } from 'react';
import {
  ClipboardList, CheckCircle, ArrowLeft, Star, CircleDot, CheckSquare, AlignLeft,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { apiGet, apiPost } from '../api/client';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';

const PollResponse = () => {
  const { user } = useAuth();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPoll, setSelectedPoll] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadPolls();
  }, []);

  const loadPolls = async () => {
    setLoading(true);
    try {
      const data = await apiGet('/polls?statut=actif');
      setPolls(Array.isArray(data) ? data : []);
    } catch {
      setPolls([]);
    } finally {
      setLoading(false);
    }
  };

  const alreadyResponded = (poll) => {
    if (!poll.responses || !user) return false;
    const uid = user?._id || user?.id || user?.email;
    return poll.responses.some(
      (r) => r.respondentId === uid || r.respondentEmail === user?.email
    );
  };

  const selectPoll = (poll) => {
    setSelectedPoll(poll);
    setAnswers({});
    setSubmitted(false);
    setError('');
  };

  const updateAnswer = (questionIdx, value) => {
    setAnswers((prev) => ({ ...prev, [questionIdx]: value }));
  };

  const validate = () => {
    if (!selectedPoll) return false;
    for (let i = 0; i < selectedPoll.questions.length; i++) {
      const q = selectedPoll.questions[i];
      if (q.required) {
        const val = answers[i];
        if (val === undefined || val === '' || val === null ||
            (Array.isArray(val) && val.length === 0)) {
          setError(`La question ${i + 1} "${q.text}" est obligatoire.`);
          return false;
        }
      }
    }
    return true;
  };

  const submitResponse = async () => {
    if (!validate()) return;
    setSubmitting(true);
    setError('');
    try {
      await apiPost(`/polls/${selectedPoll._id}/responses`, {
        respondentId: user?._id || user?.id || user?.email || 'anonymous',
        respondentEmail: selectedPoll.anonymous ? '' : (user?.email || ''),
        answers,
      });
      setSubmitted(true);
      setPolls((prev) =>
        prev.map((p) =>
          p._id === selectedPoll._id
            ? { ...p, responses: [...(p.responses || []), { respondentId: user?._id || user?.email, answers }] }
            : p
        )
      );
    } catch (e) {
      setError(e?.message || 'Erreur lors de la soumission.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderQuestionInput = (question, idx) => {
    const value = answers[idx];

    switch (question.type) {
      case 'single':
        return (
          <div className="space-y-2">
            {(question.options || []).map((opt, oi) => (
              <label key={oi} className="flex items-center gap-3 cursor-pointer rounded-xl border border-slate-100 px-4 py-3 hover:bg-slate-50 transition-colors">
                <input
                  type="radio"
                  name={`poll-q-${idx}`}
                  checked={value === opt}
                  onChange={() => updateAnswer(idx, opt)}
                  className="h-4 w-4 text-blue-600"
                />
                <span className="text-sm text-slate-700">{opt}</span>
              </label>
            ))}
          </div>
        );

      case 'multiple':
        return (
          <div className="space-y-2">
            {(question.options || []).map((opt, oi) => {
              const checked = Array.isArray(value) ? value.includes(opt) : false;
              return (
                <label key={oi} className="flex items-center gap-3 cursor-pointer rounded-xl border border-slate-100 px-4 py-3 hover:bg-slate-50 transition-colors">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      const current = Array.isArray(value) ? [...value] : [];
                      if (e.target.checked) {
                        current.push(opt);
                      } else {
                        const i = current.indexOf(opt);
                        if (i > -1) current.splice(i, 1);
                      }
                      updateAnswer(idx, current);
                    }}
                    className="h-4 w-4 rounded text-blue-600"
                  />
                  <span className="text-sm text-slate-700">{opt}</span>
                </label>
              );
            })}
          </div>
        );

      case 'text':
        return (
          <textarea
            value={value || ''}
            onChange={(e) => updateAnswer(idx, e.target.value)}
            rows={3}
            placeholder="Votre réponse..."
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        );

      case 'rating':
        return (
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => updateAnswer(idx, n)}
                className="p-0.5 transition-colors"
              >
                <Star
                  size={24}
                  className={Number(value) >= n ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}
                />
              </button>
            ))}
          </div>
        );

      default:
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => updateAnswer(idx, e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
        );
    }
  };

  const qTypeIcon = (type) => {
    switch (type) {
      case 'single': return CircleDot;
      case 'multiple': return CheckSquare;
      case 'text': return AlignLeft;
      case 'rating': return Star;
      default: return CircleDot;
    }
  };

  if (selectedPoll) {
    return (
      <div className="space-y-6">
        <PageHeader
          title={selectedPoll.titre}
          description={selectedPoll.description || 'Répondez à ce sondage'}
          actions={
            <button
              onClick={() => { setSelectedPoll(null); setSubmitted(false); setError(''); }}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft size={16} />
              Retour
            </button>
          }
        />

        {submitted ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-10 text-center shadow-sm">
            <CheckCircle size={48} className="mx-auto mb-4 text-emerald-500" />
            <h3 className="mb-2 text-lg font-semibold text-emerald-800">Vote enregistré !</h3>
            <p className="text-sm text-emerald-600">Merci pour votre participation.</p>
            <button
              onClick={() => { setSelectedPoll(null); setSubmitted(false); }}
              className="mt-6 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Retour à la liste
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <Badge variant="brand">Actif</Badge>
              {selectedPoll.anonymous && <Badge variant="neutral">Anonyme</Badge>}
              <Badge variant="neutral">{selectedPoll.questions?.length || 0} question(s)</Badge>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div className="space-y-5">
              {selectedPoll.questions.map((q, idx) => {
                const QIcon = qTypeIcon(q.type);
                return (
                  <div key={idx} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                        {idx + 1}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-slate-900">{q.text}</p>
                          {q.required && <span className="text-rose-400">*</span>}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                          <QIcon size={12} />
                          {q.type === 'single' && 'Choix unique'}
                          {q.type === 'multiple' && 'Choix multiple'}
                          {q.type === 'text' && 'Réponse libre'}
                          {q.type === 'rating' && 'Évaluation 1-5'}
                        </div>
                      </div>
                    </div>
                    {renderQuestionInput(q, idx)}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                onClick={submitResponse}
                disabled={submitting}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
              >
                <CheckCircle size={16} />
                {submitting ? 'Envoi...' : 'Voter'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sondages"
        description="Consultez et votez dans les sondages actifs"
      />

      {loading ? (
        <div className="text-sm text-slate-500">Chargement...</div>
      ) : polls.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center shadow-sm">
          <ClipboardList size={32} className="mx-auto mb-3 text-slate-300" />
          <p className="text-sm text-slate-500">Aucun sondage disponible</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {polls.map((poll) => {
            const responded = alreadyResponded(poll);
            return (
              <div
                key={poll._id}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-slate-900">{poll.titre}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {poll.questions?.length || 0} question(s)
                    </p>
                  </div>
                  <Badge variant={responded ? 'neutral' : 'success'}>
                    {responded ? 'Voté' : 'En attente'}
                  </Badge>
                </div>
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {poll.anonymous && <Badge variant="neutral">Anonyme</Badge>}
                  <Badge variant="neutral">{poll.responses?.length || 0} vote(s)</Badge>
                </div>
                {poll.description && (
                  <p className="mb-3 text-xs text-slate-500 line-clamp-2">{poll.description}</p>
                )}
                <button
                  onClick={() => selectPoll(poll)}
                  disabled={responded}
                  className="w-full rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {responded ? 'Déjà voté' : 'Voter'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PollResponse;
