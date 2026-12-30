import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const DELTA_TONE = {
  positive: 'text-emerald-700 dark:text-emerald-400',
  negative: 'text-rose-700 dark:text-rose-400',
  muted: 'text-[#64707d] dark:text-[#848e9a]',
};

const ICON_TONE = {
  blue: 'text-[#1d4ed8] dark:text-[#60a5fa]',
  green: 'text-emerald-700 dark:text-emerald-400',
  red: 'text-rose-700 dark:text-rose-400',
  amber: 'text-[#3e4852] dark:text-[#9ca5b0]',
  cyan: 'text-[#3e4852] dark:text-[#9ca5b0]',
  purple: 'text-[#3e4852] dark:text-[#9ca5b0]',
  slate: 'text-[#3e4852] dark:text-[#9ca5b0]',
};

/**
 * Clean architectural KPI tile (API-compatible replacement for the legacy sparkline card).
 * Zero fake decorative bar charts, zero rainbow neon icons.
 */
const SparkStatCard = ({
  title,
  value,
  delta,
  deltaTone,
  icon: Icon,
  accent = 'blue',
  subtitle,
  to,
  onClick,
}) => {
  const isNegative =
    deltaTone === 'negative' ||
    (deltaTone === undefined && typeof delta === 'string' && delta.trim().startsWith('-'));
  const resolvedTone =
    deltaTone === 'muted' ? 'muted' : isNegative ? 'negative' : deltaTone === 'positive' ? 'positive' : 'muted';

  const interactive = Boolean(to || onClick);
  const className = `group flex h-full flex-col justify-between rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-5 transition-colors duration-150 dark:border-[#232830] dark:bg-[#13161b] ${
    interactive
      ? 'cursor-pointer hover:border-[#0f1419]/30 hover:bg-[#fafbfc] dark:hover:border-[#3b4452] dark:hover:bg-[#171b21]'
      : ''
  }`;

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="truncate text-[12px] font-medium text-[#64707d] dark:text-[#848e9a]">
          {title}
        </p>
        {Icon && (
          <Icon
            size={16}
            strokeWidth={1.75}
            className={`shrink-0 ${ICON_TONE[accent] || ICON_TONE.blue}`}
          />
        )}
      </div>

      <div className="mt-4">
        <p className="font-display text-[28px] font-semibold leading-none tracking-[-0.02em] text-[#0f1419] tabular-nums dark:text-[#f1f3f5]">
          {value}
        </p>
      </div>

      {(delta !== undefined && delta !== null) || subtitle || interactive ? (
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#eef0f3] pt-3 text-[12px] dark:border-[#1e232b]">
          <div className="flex min-w-0 items-center gap-2">
            {delta !== undefined && delta !== null && (
              <span className={`shrink-0 font-medium tabular-nums ${DELTA_TONE[resolvedTone]}`}>
                {delta}
              </span>
            )}
            {subtitle && (
              <span className="truncate text-[#64707d] dark:text-[#848e9a]">{subtitle}</span>
            )}
          </div>
          {interactive && (
            <ArrowUpRight
              size={14}
              className="shrink-0 text-[#9aa5b1] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#0f1419] rtl:-scale-x-100 dark:text-[#5c6573] dark:group-hover:text-[#f1f3f5]"
            />
          )}
        </div>
      ) : null}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={className}>
        {content}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={`${className} w-full text-start`}>
        {content}
      </button>
    );
  }
  return <div className={className}>{content}</div>;
};

export default SparkStatCard;
