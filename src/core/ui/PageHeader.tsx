type PageHeaderProps = {
  icon?: string;
  title: string;
  description?: string;
};

/** Title block at the top of a screen. Modules use it so all screens look alike. */
export function PageHeader({ icon, title, description }: PageHeaderProps) {
  return (
    <header className="mb-6">
      <h1 className="flex items-center gap-2 text-2xl font-bold">
        {icon && <span aria-hidden="true">{icon}</span>}
        {title}
      </h1>
      {description && <p className="mt-1 text-stone-600 dark:text-stone-400">{description}</p>}
    </header>
  );
}
