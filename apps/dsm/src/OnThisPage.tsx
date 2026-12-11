import { useEffect, useState } from 'react';

export interface SectionLink { id: string; title: string }

/** The sections the current page rendered (every `Section` marks itself), read after the page mounts. */
export function useSections(page: string): SectionLink[] {
  const [list, setList] = useState<SectionLink[]>([]);
  useEffect(() => {
    const read = () => {
      const next = Array.from(document.querySelectorAll<HTMLElement>('main [data-doc-section]')).map((el) => ({ id: el.id, title: el.dataset.docTitle ?? el.id }));
      setList((prev) => (prev.length === next.length && prev.every((p, i) => p.id === next[i].id && p.title === next[i].title) ? prev : next));
    };
    const raf = requestAnimationFrame(read);
    return () => cancelAnimationFrame(raf);
  }, [page]);
  return list;
}

const link = 'block rounded-control px-3 py-2 type-body-compact focus-visible:focus-ring';

/** Narrow and mid widths: a disclosure beside the status chip that opens a list. Hidden from 1536px, where the rail shows. */
export function OnThisPageInline({ sections, page }: { sections: SectionLink[]; page: string }) {
  if (sections.length < 2) return null;
  const close = (el: HTMLElement, refocus: boolean) => {
    const d = el.closest('details');
    d?.removeAttribute('open');
    if (refocus) d?.querySelector('summary')?.focus();
  };
  return (
    <details
      className="group/toc relative min-[96rem]:hidden"
      data-testid="toc-inline"
      onKeyDown={(e) => { if (e.key === 'Escape') close(e.currentTarget, true); }}
    >
      <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-control px-3 py-2 type-label-control text-link focus-visible:focus-ring [&::-webkit-details-marker]:hidden">
        On this page
        <span aria-hidden className="type-meta-default text-secondary">({sections.length})</span>
        <svg aria-hidden viewBox="0 0 16 16" className="size-4 transition-transform group-open/toc:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6l4 4 4-4" /></svg>
      </summary>
      <ul className="absolute left-0 top-full z-30 sm:left-auto sm:right-0 mt-2 flex max-h-[60vh] w-72 max-w-[calc(100vw-2.5rem)] flex-col gap-0.5 overflow-y-auto rounded-container border border-subtle bg-surface p-2 shadow-overlay">
        {sections.map((s) => <li key={s.id}><a className={`${link} text-primary hover:bg-surface-subtle`} href={`#/${page}/${s.id}`} onClick={(e) => close(e.currentTarget, false)}>{s.title}</a></li>)}
      </ul>
    </details>
  );
}

/** From 1536px: a sticky rail to the right of the content. */
export function OnThisPageRail({ sections, page, current, inert }: { sections: SectionLink[]; page: string; current: string | null; inert?: boolean }) {
  if (sections.length < 2) return null;
  return (
    <nav aria-label="On this page" inert={inert} data-testid="toc-rail" className="sticky top-[5rem] hidden h-[calc(100dvh-5rem)] w-60 shrink-0 overflow-y-auto px-5 py-14 min-[96rem]:block">
      <p className="mb-3 px-3 type-label-status text-secondary">On this page</p>
      <ul className="flex flex-col gap-0.5">
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#/${page}/${s.id}`} aria-current={current === s.id ? 'location' : undefined} className={`${link} ${current === s.id ? 'bg-surface-selected type-label-control text-link' : 'text-primary hover:bg-surface-subtle'}`}>{s.title}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Tables and code samples that scroll sideways must be reachable from the keyboard (WCAG 2.1.1). Whenever the
 * page or the viewport changes, any `.overflow-x-auto` in the content that really overflows becomes a labelled,
 * focusable region; one that fits loses it again, so a Tab stop never points at nothing.
 */
export function useScrollRegions(page: string) {
  useEffect(() => {
    const apply = () => {
      const seen = new Map<string, number>(); // labels must be unique on the page (landmark-unique)
      document.querySelectorAll<HTMLElement>('main .overflow-x-auto').forEach((el) => {
        const overflows = el.scrollWidth > el.clientWidth + 1;
        if (overflows) {
          const kind = el.tagName === 'PRE' ? 'Code sample' : 'Scrollable table';
          const section = el.closest<HTMLElement>('[data-doc-section]')?.dataset.docTitle;
          const base = section ? `${kind}, ${section}` : kind;
          const n = (seen.get(base) ?? 0) + 1;
          seen.set(base, n);
          el.setAttribute('data-scroll-region', '');
          el.tabIndex = 0;
          el.classList.add('focus-visible:focus-ring');
          el.setAttribute('role', 'region');
          el.setAttribute('aria-label', n > 1 ? `${base} (${n})` : base);
        } else if (el.hasAttribute('data-scroll-region')) {
          el.removeAttribute('data-scroll-region');
          el.removeAttribute('tabindex');
          el.classList.remove('focus-visible:focus-ring');
          el.removeAttribute('role');
          el.removeAttribute('aria-label');
        }
      });
    };
    const raf = requestAnimationFrame(() => requestAnimationFrame(apply));
    window.addEventListener('resize', apply);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', apply); };
  }, [page]);
}
