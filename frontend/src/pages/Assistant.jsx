import { useState, useRef, useEffect } from 'react';
import PageHeader from '../components/ui/PageHeader';
import { Send, Bot, User, Sparkles, MoreHorizontal, FileText } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const INITIAL_MESSAGES = [
  { id: 1, sender: 'bot', text: 'Bonjour ! Je suis l\'assistant IA de FSB EduCRM. Comment puis-je vous aider aujourd\'hui ?', time: '10:00' },
  { id: 2, sender: 'user', text: 'Quels sont les documents requis pour l\'inscription au Master GL ?', time: '10:02' },
  { id: 3, sender: 'bot', text: 'Pour l\'inscription au Master GL, vous devez fournir les documents suivants :\n\n1. Copie de la CIN ou du passeport\n2. Copie certifiée conforme du diplôme de Licence\n3. Relevés de notes des 3 années de Licence\n4. CV à jour\n5. 2 photos d\'identité\n\nVous pouvez téléverser ces documents dans la section "Documents" de votre espace.', time: '10:02' },
];

const SUGGESTIONS = [
  "Date limite d'inscription ?",
  "Où trouver mon emploi du temps ?",
  "Justifier une absence",
];

const Assistant = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (text) => {
    if (!text.trim()) return;

    const newUserMsg = {
      id: Date.now(),
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInputValue('');
    setIsTyping(true);

    // Mock AI response
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'bot',
        text: 'Ceci est une réponse générée par l\'assistant IA. Dans la version finale, cette interface sera connectée à un véritable modèle de langage pour vous fournir des réponses personnalisées basées sur les données de l\'université.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 1500);
  };

  return (
    <div className="space-y-6 h-[calc(100vh-6rem)] flex flex-col">
      <PageHeader
        title="Assistant IA"
        description="Posez vos questions sur la scolarité, les procédures ou vos cours"
      />

      <div className="flex-1 flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm max-w-5xl mx-auto w-full">
        {/* Chat Header */}
        <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/50 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-sm">
            <Sparkles size={20} className="text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">EduCRM Assistant</h2>
            <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              En ligne
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
             <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
               <FileText size={18} />
             </button>
             <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
               <MoreHorizontal size={18} />
             </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50/30">
          <div className="space-y-6">
            <div className="text-center">
              <span className="text-xs font-medium text-slate-400 bg-slate-100 px-3 py-1 rounded-full">Aujourd'hui</span>
            </div>
            
            {messages.map((msg) => (
              <div key={msg.id} className={`flex gap-3 max-w-[80%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                <div className={`mt-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${msg.sender === 'user' ? 'bg-slate-200' : 'bg-gradient-to-br from-blue-600 to-indigo-600 shadow-sm'}`}>
                  {msg.sender === 'user' ? <User size={16} className="text-slate-600" /> : <Bot size={16} className="text-white" />}
                </div>
                <div>
                  <div className={`rounded-2xl px-5 py-3.5 shadow-sm text-sm whitespace-pre-wrap ${
                    msg.sender === 'user' 
                      ? 'bg-blue-600 text-white rounded-br-none' 
                      : 'bg-white border border-slate-100 text-slate-700 rounded-bl-none'
                  }`}>
                    {msg.text}
                  </div>
                  <span className={`text-[10px] text-slate-400 mt-1 block ${msg.sender === 'user' ? 'text-right' : ''}`}>
                    {msg.time}
                  </span>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex gap-3 max-w-[80%]">
                <div className="mt-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 shadow-sm">
                  <Bot size={16} className="text-white" />
                </div>
                <div className="bg-white border border-slate-100 rounded-2xl rounded-bl-none px-5 py-4 shadow-sm flex items-center gap-1.5">
                  <div className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-slate-100 bg-white">
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
            {SUGGESTIONS.map((sug, i) => (
              <button 
                key={i} 
                onClick={() => handleSend(sug)}
                className="whitespace-nowrap px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium rounded-full transition-colors border border-blue-100"
              >
                {sug}
              </button>
            ))}
          </div>
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(inputValue); }}
            className="flex items-end gap-2"
          >
            <div className="flex-1 relative">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(inputValue);
                  }
                }}
                placeholder="Posez votre question..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                rows={1}
                style={{ minHeight: '46px', maxHeight: '120px' }}
              />
            </div>
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping}
              className="flex h-[46px] w-[46px] items-center justify-center rounded-xl bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <Send size={18} className="ml-1" />
            </button>
          </form>
          <div className="mt-2 text-center">
            <p className="text-[10px] text-slate-400">L'IA peut faire des erreurs. Vérifiez les informations importantes avec la scolarité.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Assistant;
