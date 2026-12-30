export const SkeletonBlock = ({ className = '' }) => (
  <div className={`skeleton rounded-lg ${className}`} aria-hidden="true" />
);

export const StatCardSkeleton = () => (
  <div className="rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-5 dark:border-[#232830] dark:bg-[#13161b]">
    <div className="flex items-start justify-between">
      <SkeletonBlock className="h-9 w-9 rounded-lg" />
      <SkeletonBlock className="h-4 w-12" />
    </div>
    <div className="mt-4 space-y-2.5">
      <SkeletonBlock className="h-3.5 w-24" />
      <SkeletonBlock className="h-8 w-20" />
    </div>
  </div>
);

export const ListRowSkeleton = ({ rows = 4 }) => (
  <div className="divide-y divide-slate-100 dark:divide-slate-800">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-3 py-3">
        <SkeletonBlock className="h-8 w-8 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <SkeletonBlock className="h-3.5 w-2/5" />
          <SkeletonBlock className="h-3 w-3/5" />
        </div>
        <SkeletonBlock className="h-5 w-14 rounded-md" />
      </div>
    ))}
  </div>
);

export const TableSkeleton = ({ rows = 5, cols = 5 }) => (
  <div className="overflow-hidden rounded-lg border border-[#e2e6eb] bg-[#ffffff] dark:border-[#232830] dark:bg-[#13161b]">
    <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/40">
      <SkeletonBlock className="h-3.5 w-48" />
    </div>
    <div className="divide-y divide-slate-100 dark:divide-slate-800">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-4 px-5 py-3.5">
          {Array.from({ length: cols }).map((__, c) => (
            <SkeletonBlock key={c} className={`h-3.5 ${c === 0 ? 'w-1/4' : 'flex-1'}`} />
          ))}
        </div>
      ))}
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-2">
        <SkeletonBlock className="h-7 w-64" />
        <SkeletonBlock className="h-4 w-80" />
      </div>
      <div className="flex gap-2">
        <SkeletonBlock className="h-9 w-28 rounded-lg" />
        <SkeletonBlock className="h-9 w-36 rounded-lg" />
      </div>
    </div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCardSkeleton />
      <StatCardSkeleton />
      <StatCardSkeleton />
      <StatCardSkeleton />
    </div>
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <div className="rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-5 lg:col-span-2 dark:border-[#232830] dark:bg-[#13161b]">
        <SkeletonBlock className="mb-4 h-5 w-44" />
        <ListRowSkeleton rows={5} />
      </div>
      <div className="rounded-lg border border-[#e2e6eb] bg-[#ffffff] p-5 dark:border-[#232830] dark:bg-[#13161b]">
        <SkeletonBlock className="mb-4 h-5 w-36" />
        <SkeletonBlock className="h-36 w-full rounded-lg" />
      </div>
    </div>
  </div>
);
