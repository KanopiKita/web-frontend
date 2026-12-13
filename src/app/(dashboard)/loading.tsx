const Line = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-[var(--mui-palette-action-hover)] ${className}`} />
)

export default function DashboardLoading() {
  return (
    <div className='p-6'>
      <Line className='mb-3 h-8 w-64' />
      <Line className='mb-8 h-4 w-96 max-w-full' />

      <div className='mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        {Array.from({ length: 4 }).map((_, index) => (
          <Line key={index} className='h-28 w-full' />
        ))}
      </div>

      <Line className='mb-4 h-10 w-52' />
      <Line className='h-[420px] w-full' />
    </div>
  )
}
