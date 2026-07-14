import { Check } from 'lucide-react';

const STEPS = ['Soumise', 'En traitement', 'Prête', 'Récupérée'];

const stepIndex = (status) => {
  const idx = STEPS.indexOf(status);
  return idx >= 0 ? idx : 0;
};

const RequestTimeline = ({ status }) => {
  const current = stepIndex(status);

  return (
    <ol className="flex items-center gap-1">
      {STEPS.map((step, index) => {
        const done = index <= current;
        const active = index === current;
        return (
          <li key={step} className="flex flex-1 items-center gap-1">
            <div className="flex min-w-0 flex-col items-center gap-1">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                  done
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-400'
                }`}
              >
                {done && index < current ? <Check size={12} /> : index + 1}
              </span>
              <span
                className={`hidden truncate text-center text-[10px] font-medium sm:block ${
                  active ? 'text-blue-700' : done ? 'text-slate-600' : 'text-slate-400'
                }`}
              >
                {step}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div className={`mb-4 h-0.5 flex-1 ${index < current ? 'bg-blue-400' : 'bg-slate-200'}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
};

export default RequestTimeline;
