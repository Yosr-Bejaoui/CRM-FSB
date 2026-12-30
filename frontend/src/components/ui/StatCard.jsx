import { ArrowUpRight, TrendingDown, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const TONE_MAP = {
  blue: {
    chip: 'bg-blue-50 text-blue-600 ring-1 ring-blue-100 dark:bg-blue-500/15 dark:text-blue-400 dark:ring-blue-500/20',
    bar: 'bg-blue-600 dark:bg-blue-500',
  },
  emerald: {
    chip: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/20',
    bar: 'bg-emerald-500 dark:bg-emerald-400',
  },
  amber: {
    chip: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-400 dark:ring-indigo-500/20',
    bar: 'bg-indigo-500 dark:bg-indigo-400',
  },
  rose: {
    chip: 'bg-rose-50 text-rose-600 ring-1 ring-rose-100 dark:bg-rose-500/15 dark:text-rose-400 dark:ring-rose-500/20',
    bar: 'bg-rose-500 dark:bg-rose-400',
  },
  indigo: {
    chip: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-400 dark:ring-indigo-500/20',
    bar: 'bg-indigo-600 dark:bg-indigo-500',
  },
  slate: {
    chip: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
    bar: 'bg-slate-600 dark:bg-slate-400',
  },
};

const StatCard = ({
  title,
  value,
  subtitle,
  change,
  trend,
  icon: Icon,
  progress,
  progressTone = 'blue',
  to,
  onClick,
}) => {
  const isInteractive = Boolean(to || onClick);
  const hasProgress = typeof progress === 'number' && !Number.isNaN(progress);
  const clamped = hasProgress ? Math.max(0, Math.min(100, progress)) : 0;
  const tone = TONE_MAP[progressTone] || TONE_MAP.blue;

  const content = (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <span className="block truncate text-[12px] font-medium text-slate-500 dark:text-slate-400">
            {title}
          </span>
          <p className="mt-2 tabular-nums text-[30px] font-bold leading-none tracking-tight text-slate-900 dark:text-slate-50">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone.chip}`}>
            <Icon size={19} strokeWidth={1.9} />
          </div>
        )}
      </div>

      {hasProgress && (
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-[width] duration-500 ${tone.bar}`}
            style={{ width: `${clamped}%` }}
          />
        </div>
      )}

      {(subtitle || change || isInteractive) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          <div className="flex min-w-0 items-center gap-2">
            {change && (
              <span
                className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 tabular-nums text-[11px] font-semibold ${
                  trend === 'down'
                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                    : trend === 'warn'
                      ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                      : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                }`}
              >
                {trend === 'down' ? (
                  <TrendingDown size={11} />
                ) : trend === 'up' ? (
                  <TrendingUp size={11} />
                ) : null}
                {change}
              </span>
            )}
            {subtitle && (
              <span className="truncate text-slate-500 dark:text-slate-400">{subtitle}</span>
            )}
          </div>
          {isInteractive && (
            <ArrowUpRight
              size={15}
              className="shrink-0 text-slate-300 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 rtl:-scale-x-100 dark:text-slate-600 dark:group-hover:text-blue-400"
            />
          )}
        </div>
      )}
    </div>
  );

  const baseCls =
    'group relative block h-full w-full rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-5 text-start transition-colors duration-150 dark:border-[#232830] dark:bg-[#13161b]';
  const interactiveCls = isInteractive
    ? 'cursor-pointer hover:border-[#0f1419]/30 hover:bg-[#fafbfc] dark:hover:border-[#3b4452] dark:hover:bg-[#171b21]'
    : '';

  if (to) {
    return (
      <Link to={to} className={`${baseCls} ${interactiveCls}`}>
        {content}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${baseCls} ${interactiveCls}`}>
        {content}
      </button>
    );
  }

  return <div className={baseCls}>{content}</div>;
};

export default StatCard;
