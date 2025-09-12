interface SectionProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export function Section({ children, className = "", id }: SectionProps) {
  return (
    <section id={id} className={`max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-16 ${className}`}>
      {children}
    </section>
  );
}
