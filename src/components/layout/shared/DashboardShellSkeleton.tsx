const SkeletonLine = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-[var(--mui-palette-action-hover)] ${className}`} />
)

export default function DashboardShellSkeleton() {
  return (
    <div className='flex min-h-screen bg-[var(--mui-palette-background-default)]'>
      <aside className='hidden w-[260px] shrink-0 border-r border-[var(--mui-palette-divider)] p-5 md:block'>
        <SkeletonLine className='mb-8 h-10 w-40' />
        <div className='space-y-3'>
          {Array.from({ length: 8 }).map((_, index) => (
            <SkeletonLine key={index} className='h-9 w-full' />
          ))}
        </div>
      </aside>

      <div className='flex min-w-0 flex-1 flex-col'>
        <header className='flex h-16 items-center justify-between border-b border-[var(--mui-palette-divider)] px-6'>
          <SkeletonLine className='h-8 w-64' />
          <SkeletonLine className='h-9 w-24' />
        </header>

        <main className='flex-1 p-6'>
          <div className='mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            {Array.from({ length: 4 }).map((_, index) => (
              <SkeletonLine key={index} className='h-28 w-full' />
            ))}
          </div>
          <SkeletonLine className='mb-4 h-10 w-52' />
          <SkeletonLine className='h-[420px] w-full' />
        </main>
      </div>
    </div>
  )
}
