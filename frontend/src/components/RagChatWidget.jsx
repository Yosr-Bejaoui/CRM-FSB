import { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, SendHorizontal, Sparkles, BookOpenText } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');

const QUICK_PROMPTS = [
  'Quels documents sont utiles pour une demande administrative ?',
  'Comment fonctionne la détection des absences ?',
  'Quelles sont les étapes pour un étudiant en difficulté ?',
];

const INITIAL_MESSAGE = {
  role: 'assistant',
  content: "Je suis connecté au corpus RAG FSB. Posez une question sur la vie universitaire, les procédures ou les documents utiles.",
  sources: [],
};

const RagChatWidget = ({ compact = false }) => {
  const { role, user, token } = useAuth();
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const appendMessage = (message) => {
    setMessages((current) => [...current, message]);
  };

  const submitQuestion = async (value) => {
    const trimmedValue = value.trim();
    if (!trimmedValue || loading) {
      return;
    }

    setQuestion('');
    setError('');
    appendMessage({ role: 'user', content: trimmedValue, sources: [] });
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/assistant/question`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          question: trimmedValue,
          context: {
            role,
            user: {
              id: user?.id,
              prenom: user?.prenom,
              nom: user?.nom,
              departement: user?.departement,
              niveau: user?.niveau,
              specialite: user?.specialite,
              groupe: user?.groupe,
            },
          },
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message || payload.error || 'Impossible de joindre l\'assistant IA');
      }

      const answer = payload.data?.answer ?? payload.answer ?? 'Aucune réponse disponible.';
      const sources = payload.data?.sources ?? payload.sources ?? [];

      appendMessage({
        role: 'assistant',
        content: answer,
        sources,
      });
    } catch (requestError) {
      const message = requestError.message || 'Erreur inconnue';
      setError(message);
      appendMessage({
        role: 'assistant',
        content: `Je ne peux pas répondre pour le moment. ${message}`,
        sources: [],
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitQuestion(question);
  };

  return (
    <section className={`flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-white ${compact ? 'shadow-[0_24px_80px_rgba(15,23,42,0.18)]' : 'shadow-[0_30px_100px_rgba(15,23,42,0.16)]'}`}>
      <div className="border-b border-slate-200 bg-slate-50/90 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-blue-700">
              <Sparkles size={12} />
              Assistant RAG FSB
            </p>
            <h3 className="mt-3 text-lg font-semibold text-slate-900">Posez une question au corpus universitaire</h3>
            <p className="mt-1 text-sm text-slate-500">Réponses générées depuis les dossiers locaux de la FSB.</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/25">
            <Bot size={22} />
          </div>
        </div>
      </div>

      <div className={`flex-1 space-y-4 overflow-y-auto bg-slate-50 px-4 py-4 ${compact ? 'max-h-112' : 'min-h-96'} `}>
        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}-${message.content.slice(0, 10)}`}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                  : 'border border-slate-200 bg-white text-slate-700 shadow-sm'
              }`}
            >
              <p className="whitespace-pre-line">{message.content}</p>
              {message.sources?.length > 0 && (
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                    <BookOpenText size={12} />
                    Sources
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {message.sources.map((source) => (
                      <span
                        key={source.source}
                        className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-600"
                        title={source.excerpt}
                      >
                        {source.title}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm">
              <Loader2 size={16} className="animate-spin text-blue-600" />
              Analyse du corpus RAG FSB en cours...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-slate-200 bg-white px-4 py-4">
        <div className="mb-3 flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => submitQuestion(prompt)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs font-medium text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-end gap-3">
          <div className="flex-1">
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Votre question
            </label>
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Ex. Quels documents dois-je fournir pour une demande ?"
              rows={compact ? 2 : 3}
              className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-300 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
            {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
          </div>
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
          >
            <SendHorizontal size={16} />
            Envoyer
          </button>
        </form>
      </div>
    </section>
  );
};

export default RagChatWidget;