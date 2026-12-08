import { CategoryName } from '../types/glossary.ts';

export type AppRouteView = 'landing' | 'glossary' | 'term-detail' | 'reading-tutor' | 'admin';

export type AttributeFilter = 'all' | 'egyptian' | 'plural' | 'verb' | 'needs_review';

export interface GlossaryQueryState {
  q?: string;
  category?: CategoryName | '';
  subcategory?: string;
  filter?: AttributeFilter;
  page?: number;
}

export interface ParsedRoute {
  view: AppRouteView;
  termId: string | null;
  glossaryState: GlossaryQueryState;
}

const VALID_FILTERS = new Set<AttributeFilter>(['all', 'egyptian', 'plural', 'verb', 'needs_review']);

export function parseCurrentRoute(): ParsedRoute {
  if (typeof window === 'undefined') {
    return { view: 'landing', termId: null, glossaryState: {} };
  }

  const rawHash = window.location.hash.replace(/^#/, '');
  const pathname = window.location.pathname || '/';
  const searchParams = new URLSearchParams(window.location.search);

  const glossaryState: GlossaryQueryState = {
    q: searchParams.get('q') || '',
    category: (searchParams.get('category') as CategoryName) || '',
    subcategory: searchParams.get('subcategory') || '',
    filter: VALID_FILTERS.has(searchParams.get('filter') as AttributeFilter)
      ? (searchParams.get('filter') as AttributeFilter)
      : 'all',
    page: Math.max(1, Number(searchParams.get('page')) || 1),
  };

  if (rawHash === '/admin' || pathname === '/admin') {
    return { view: 'admin', termId: null, glossaryState };
  }

  if (rawHash === '/reading-tutor' || pathname === '/reading-tutor') {
    return { view: 'reading-tutor', termId: null, glossaryState };
  }

  const termMatch = rawHash.match(/^\/term\/([^?#]+)/) || pathname.match(/^\/term\/([^?#]+)/);
  if (termMatch && termMatch[1]) {
    return {
      view: 'term-detail',
      termId: decodeURIComponent(termMatch[1]),
      glossaryState,
    };
  }

  if (rawHash.startsWith('/glossary') || pathname.startsWith('/glossary')) {
    return { view: 'glossary', termId: null, glossaryState };
  }

  return { view: 'landing', termId: null, glossaryState };
}

export function buildRouteUrl(
  view: AppRouteView,
  options?: { termId?: string; glossaryState?: GlossaryQueryState }
): string {
  if (view === 'admin') return '/admin';
  if (view === 'reading-tutor') return '/reading-tutor';
  if (view === 'term-detail' && options?.termId) {
    return `/term/${encodeURIComponent(options.termId)}`;
  }
  if (view === 'glossary') {
    const params = new URLSearchParams();
    const gs = options?.glossaryState;
    if (gs?.q?.trim()) params.set('q', gs.q.trim());
    if (gs?.category) params.set('category', gs.category);
    if (gs?.subcategory) params.set('subcategory', gs.subcategory);
    if (gs?.filter && gs.filter !== 'all') params.set('filter', gs.filter);
    if (gs?.page && gs.page > 1) params.set('page', String(gs.page));
    const qs = params.toString();
    return qs ? `/glossary?${qs}` : '/glossary';
  }
  return '/';
}

export function pushRoute(
  view: AppRouteView,
  options?: { termId?: string; glossaryState?: GlossaryQueryState; replace?: boolean }
): void {
  if (typeof window === 'undefined') return;
  const target = buildRouteUrl(view, options);
  const current = `${window.location.pathname}${window.location.search}`;
  if (current === target && !window.location.hash) return;
  if (options?.replace) {
    window.history.replaceState(null, '', target);
  } else {
    window.history.pushState(null, '', target);
  }
}
