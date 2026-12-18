export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-gutter-xl animate-pulse" aria-busy="true" aria-label="Loading dashboard">
      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-36 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-32 rounded bg-light-surface-container-highest" />
              <div className="w-9 h-9 rounded-DEFAULT bg-light-surface-container-highest" />
            </div>
            <div className="space-y-2">
              <div className="h-8 w-28 rounded bg-light-surface-container-highest" />
              <div className="h-4 w-36 rounded bg-light-surface-container-high" />
            </div>
          </div>
        ))}
      </div>

      {/* Main 60/40 section */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
        <div className="xl:col-span-7 h-[460px] rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col justify-between">
          <div className="space-y-2">
            <div className="h-5 w-64 rounded bg-light-surface-container-highest" />
            <div className="h-3.5 w-80 max-w-full rounded bg-light-surface-container-high" />
          </div>
          <div className="h-36 rounded-lg bg-light-surface-container-low" />
          <div className="h-48 rounded-lg bg-light-surface-container-low" />
        </div>
        <div className="xl:col-span-5 h-[460px] rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl flex flex-col gap-4">
          <div className="h-5 w-52 rounded bg-light-surface-container-highest" />
          <div className="h-20 rounded-md bg-light-surface-container-low" />
          <div className="h-16 rounded-md bg-light-surface-container-low" />
          <div className="h-16 rounded-md bg-light-surface-container-low" />
          <div className="h-16 rounded-md bg-light-surface-container-low" />
        </div>
      </div>

      {/* Table skeleton */}
      <div className="h-64 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl space-y-4">
        <div className="h-5 w-56 rounded bg-light-surface-container-highest" />
        {[0, 1, 2, 3].map((r) => (
          <div key={r} className="h-10 rounded bg-light-surface-container-low" />
        ))}
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="animate-pulse p-gutter-xl space-y-3" aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-14 rounded-lg bg-light-surface-container-low" />
      ))}
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div className="animate-pulse grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl" aria-busy="true">
      <div className="lg:col-span-7 h-96 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl space-y-4">
        <div className="h-6 w-48 rounded bg-light-surface-container-highest" />
        <div className="h-11 rounded-DEFAULT bg-light-surface-container-low" />
        <div className="h-11 rounded-DEFAULT bg-light-surface-container-low" />
        <div className="h-11 rounded-DEFAULT bg-light-surface-container-low" />
      </div>
      <div className="lg:col-span-5 h-96 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl space-y-4">
        <div className="h-6 w-44 rounded bg-light-surface-container-highest" />
        <div className="grid grid-cols-2 gap-2.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-10 rounded-md bg-light-surface-container-low" />
          ))}
        </div>
      </div>
    </div>
  );
}
