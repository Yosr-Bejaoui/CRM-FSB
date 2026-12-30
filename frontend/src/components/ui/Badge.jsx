const variants = {
  success: {
    wrap: 'bg-emerald-50 text-emerald-800 border border-emerald-200/70 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
  },
  warning: {
    wrap: 'bg-[#f1f5f9] text-[#334155] border border-[#cbd5e1]/80 dark:bg-[#1e242e] dark:text-[#cbd5e1] dark:border-[#303846]',
    dot: 'bg-[#475569] dark:bg-[#94a3b8]',
  },
  danger: {
    wrap: 'bg-rose-50 text-rose-800 border border-rose-200/70 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20',
    dot: 'bg-rose-600 dark:bg-rose-400',
  },
  neutral: {
    wrap: 'bg-[#f0f2f5] text-[#4b5563] border border-[#e2e6eb] dark:bg-[#1a1e25] dark:text-[#9ca5b0] dark:border-[#2a303a]',
    dot: 'bg-[#848e9a]',
  },
  brand: {
    wrap: 'bg-[#eff4ff] text-[#1e40af] border border-[#dbe6fe] dark:bg-[#1d4ed8]/15 dark:text-[#93c5fd] dark:border-[#1d4ed8]/25',
    dot: 'bg-[#1d4ed8] dark:bg-[#60a5fa]',
  },
};

const Badge = ({ children, variant = 'neutral', dot = false }) => {
  const style = variants[variant] || variants.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded px-2 py-0.5 text-[11px] font-medium leading-4 ${style.wrap}`}
    >
      {dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} />}
      {children}
    </span>
  );
};

export default Badge;
