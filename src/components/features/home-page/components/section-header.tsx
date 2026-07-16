interface SectionHeaderProps {
  title: string
  subtitle?: string
}

export function SectionHeader({ title, subtitle }: SectionHeaderProps) {
  return (
    <div className="mb-4">
      <h2 className="text-foreground text-lg font-bold md:text-xl">{title}</h2>
      {subtitle && <p className="text-subdued-text mt-1 text-sm">{subtitle}</p>}
    </div>
  )
}
