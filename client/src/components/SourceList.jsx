export function SourceList({sources}) {
  if (!sources?.length) return null;
  return (
    <div className="mt-3 space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Sources
      </p>
      {sources.map((source, index) => (
        <div
          key={`${source.pageNumber}-${index}`}
          className="rounded-xl border border-slate-200 bg-white/70 p-3 text-xs dark:border-slate-700 dark:bg-slate-900/70">
          <div className="mb-1 flex items-center justify-between gap-3 font-semibold text-slate-800 dark:text-slate-100">
            <span>Page {source.pageNumber}</span>
            <span className="text-primary-500">score {source.score}</span>
          </div>
          <p className="line-clamp-3 text-slate-600 dark:text-slate-300">
            {source.snippet}
          </p>
        </div>
      ))}
    </div>
  );
}
