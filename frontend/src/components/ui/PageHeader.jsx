const PageHeader = ({ eyebrow, title, description, actions }) => (
  <div className="flex flex-col gap-4 border-b border-[#e2e6eb] pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-[#232830]">
    <div className="min-w-0">
      {eyebrow && (
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#64707d] dark:text-[#848e9a]">
          {eyebrow}
        </p>
      )}
      <h1 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#0f1419] sm:text-[26px] dark:text-[#f1f3f5]">
        {title}
      </h1>
      {description && (
        <p className="mt-1 text-[13px] text-[#64707d] dark:text-[#848e9a]">{description}</p>
      )}
    </div>
    {actions && (
      <div className="flex flex-wrap items-center gap-2 sm:justify-end">{actions}</div>
    )}
  </div>
);

export default PageHeader;
