const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
    {Icon && (
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-400 dark:border-slate-700/70 dark:bg-slate-800/60 dark:text-slate-400">
        <Icon size={20} strokeWidth={1.75} />
      </div>
    )}
    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</p>
    {description && (
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        {description}
      </p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
