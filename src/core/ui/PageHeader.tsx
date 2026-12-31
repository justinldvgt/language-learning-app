import { Rich } from "./Rich.tsx";

type PageHeaderProps = {
  icon?: string;
  /** May contain **bold** and *italic* words, like the description. */
  title: string;
  description?: string;
};

/**
 * Title block at the top of a screen. Modules use it so all screens look alike.
 * The text starts on the same line as the text in the cards below, the icon ends on their right one.
 */
export function PageHeader({ icon, title, description }: PageHeaderProps) {
  return (
    <header className="mb-6 flex items-start gap-4 border border-transparent px-5">
      <div className="flex-1">
        <h1 className="text-3xl leading-tight font-black tracking-tight text-balance">
          <Rich text={title} />
        </h1>
        {description && (
          <p className="mt-1 text-stone-700 dark:text-stone-300">
            <Rich text={description} />
          </p>
        )}
      </div>
      {icon && (
        <span aria-hidden="true" className="gel icon-tile flex size-14 shrink-0 items-center justify-center rounded-2xl text-3xl">
          {icon}
        </span>
      )}
    </header>
  );
}
