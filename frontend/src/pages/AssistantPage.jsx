import { ArrowLeft, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import RagChatWidget from '../components/RagChatWidget';

const AssistantPage = () => {
  return (
    <div className="space-y-6">
      <Link to="/app/dashboard" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700">
        <ArrowLeft size={16} />
        Retour au tableau de bord
      </Link>

      <div className="rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
            <Sparkles size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Assistant IA</p>
            <h1 className="text-2xl font-semibold text-slate-900">Chatbot RAG pour la FSB</h1>
            <p className="mt-1 text-sm text-slate-600">Interrogez le corpus local pour obtenir des réponses sur les procédures, les documents et la vie universitaire.</p>
          </div>
        </div>
      </div>

      <div className="min-h-[70vh]">
        <RagChatWidget />
      </div>
    </div>
  );
};

export default AssistantPage;