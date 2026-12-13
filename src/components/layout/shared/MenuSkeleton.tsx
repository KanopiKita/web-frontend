export default function MenuSkeleton() {
  return (
    <div className='space-y-3 px-4 py-6'>
      {Array.from({ length: 7 }).map((_, index) => (
        <div
          key={index}
          className='h-9 animate-pulse rounded-md bg-[var(--mui-palette-action-hover)]'
          style={{ width: `${72 + ((index * 7) % 24)}%` }}
        />
      ))}
    </div>
  )
}
