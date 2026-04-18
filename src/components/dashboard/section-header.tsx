type SectionHeaderProps = {
  title: string;
  subtitle?: string;
};

export function SectionHeader({ title, subtitle }: SectionHeaderProps) {
  return (
    <header className="space-y-1">
      <h1 className="break-words text-2xl font-semibold text-white sm:text-3xl">{title}</h1>
      {subtitle ? <p className="break-words text-sm text-muted md:text-base">{subtitle}</p> : null}
    </header>
  );
}
