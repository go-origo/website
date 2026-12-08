import { type SerializedPageTree, useFumadocsLoader } from 'fumadocs-core/source/client';
import type { TOCItemType } from 'fumadocs-core/toc';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import {
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { Provider, type ProviderProps } from '@/components/provider';
import { baseOptions } from '@/lib/layout.shared';

export interface DocsProps extends ProviderProps {
  tree: SerializedPageTree;
  title: string;
  description?: string;
  toc: TOCItemType[];
  markdownUrl: string;
  githubUrl: string;
}

function DocsCrosshair({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 11 11"
      className={`pointer-events-none absolute z-10 size-[11px] text-fd-muted-foreground/65 ${className}`}
    >
      <path d="M5.5 0v11M0 5.5h11" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/**
 * The React island of docs pages, the content is passed as children.
 */
export function Docs({
  tree,
  title,
  description,
  toc,
  markdownUrl,
  githubUrl,
  children,
  ...props
}: DocsProps) {
  const data = useFumadocsLoader({ tree });
  const { links, ...layout } = baseOptions();

  return (
    <Provider {...props}>
      <DocsLayout
        {...layout}
        tree={data.tree}
        links={links?.filter((link) => 'external' in link && link.external)}
      >
        <DocsPage toc={toc}>
          <header className="origo-docs-header relative mb-8 px-6 py-6 sm:px-7 sm:py-7">
            <DocsCrosshair className="-left-[5.5px] -top-[5.5px]" />
            <DocsCrosshair className="-right-[5.5px] -top-[5.5px]" />
            <DocsCrosshair className="-bottom-[5.5px] -left-[5.5px]" />
            <DocsCrosshair className="-bottom-[5.5px] -right-[5.5px]" />

            <DocsTitle className="origo-serif text-[2.5rem] font-normal leading-[1.08] tracking-[-0.015em] sm:text-[3.1rem]">
              {title}
            </DocsTitle>
            {description && (
              <DocsDescription className="mb-0 mt-3 max-w-[60ch] text-[0.98rem] leading-relaxed sm:text-[1.03rem]">
                {description}
              </DocsDescription>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-fd-border pt-4">
              <MarkdownCopyButton markdownUrl={markdownUrl} />
              <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={githubUrl} />
            </div>
          </header>
          {children}
        </DocsPage>
      </DocsLayout>
    </Provider>
  );
}
