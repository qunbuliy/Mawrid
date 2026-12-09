import { CategoryName, SearchLanguageScope, TermScope } from '../types/glossary.ts';

export type AppRouteView =
  | 'landing'
  | 'categories'
  | 'category'
  | 'glossary'
  | 'term-detail'
  | 'reading-tutor'
  | 'admin';

export type AttributeFilter = 'all' | 'egyptian' | 'plural' | 'verb' | 'needs_review';

export interface GlossaryQueryState {
  q?: string;
  category?: CategoryName | '';
  discipline?: string;
  subcategory?: string;
  language?: SearchLanguageScope;
  termScope?: TermScope | 'all';
  filter?: AttributeFilter;
  page?: number;
}

export interface ParsedRoute {
  view: AppRouteView;
  termId: string | null;
  categorySlug: string | null;
  glossaryState: GlossaryQueryState;
}

const VALID_FILTERS = new Set<AttributeFilter>(['all', 'egyptian', 'plural', 'verb', 'needs_review']);
const VALID_LANGS = new Set<SearchLanguageScope>(['all', 'en', 'ar', 'fr', 'es', 'egyptian']);

export function parseCurrentRoute(): ParsedRoute {
  if (typeof window === 'undefined') {
    return { view: 'landing', termId: null, categorySlug: null, glossaryState: {} };
  }

  const rawHash = window.location.hash.replace(/^#/, '');
  const pathname = window.location.pathname || '/';
  const searchParams = new URLSearchParams(window.location.search);

  const rawLang = searchParams.get('lang') as SearchLanguageScope;
  const rawScope = searchParams.get('scope');

  const glossaryState: GlossaryQueryState = {
    q: searchParams.get('q') || '',
    category: (searchParams.get('category') as CategoryName) || '',
    discipline: searchParams.get('discipline') || '',
    subcategory: searchParams.get('subcategory') || '',
    language: VALID_LANGS.has(rawLang) ? rawLang : 'all',
    termScope: rawScope === 'specialized' || rawScope === 'general' ? rawScope : 'all',
    filter: VALID_FILTERS.has(searchParams.get('filter') as AttributeFilter)
      ? (searchParams.get('filter') as AttributeFilter)
      : 'all',
    page: Math.max(1, Number(searchParams.get('page')) || 1),
  };

  if (rawHash === '/admin' || pathname === '/admin') {
    return { view: 'admin', termId: null, categorySlug: null, glossaryState };
  }

  if (rawHash === '/reading-tutor' || pathname === '/reading-tutor') {
    return { view: 'reading-tutor', termId: null, categorySlug: null, glossaryState };
  }

  if (rawHash === '/categories' || pathname === '/categories') {
    return { view: 'categories', termId: null, categorySlug: null, glossaryState };
  }

  const categoryMatch =
    rawHash.match(/^\/category\/([^?#]+)/) || pathname.match(/^\/category\/([^?#]+)/);
  if (categoryMatch && categoryMatch[1]) {
    return {
      view: 'category',
      termId: null,
      categorySlug: decodeURIComponent(categoryMatch[1]),
      glossaryState,
    };
  }

  const termMatch = rawHash.match(/^\/term\/([^?#]+)/) || pathname.match(/^\/term\/([^?#]+)/);
  if (termMatch && termMatch[1]) {
    return {
      view: 'term-detail',
      termId: decodeURIComponent(termMatch[1]),
      categorySlug: null,
      glossaryState,
    };
  }

  if (rawHash.startsWith('/glossary') || pathname.startsWith('/glossary')) {
    return { view: 'glossary', termId: null, categorySlug: null, glossaryState };
  }

  return { view: 'landing', termId: null, categorySlug: null, glossaryState };
}

export function buildRouteUrl(
  view: AppRouteView,
  options?: { termId?: string; categorySlug?: string; glossaryState?: GlossaryQueryState }
): string {
  if (view === 'admin') return '/admin';
  if (view === 'reading-tutor') return '/reading-tutor';
  if (view === 'categories') return '/categories';
  if (view === 'category' && options?.categorySlug) {
    const params = new URLSearchParams();
    const gs = options?.glossaryState;
    if (gs?.q?.trim()) params.set('q', gs.q.trim());
    if (gs?.subcategory) params.set('subcategory', gs.subcategory);
    if (gs?.language && gs.language !== 'all') params.set('lang', gs.language);
    if (gs?.page && gs.page > 1) params.set('page', String(gs.page));
    const qs = params.toString();
    const base = `/category/${encodeURIComponent(options.categorySlug)}`;
    return qs ? `${base}?${qs}` : base;
  }
  if (view === 'term-detail' && options?.termId) {
    return `/term/${encodeURIComponent(options.termId)}`;
  }
  if (view === 'glossary') {
    const params = new URLSearchParams();
    const gs = options?.glossaryState;
    if (gs?.q?.trim()) params.set('q', gs.q.trim());
    if (gs?.category) params.set('category', gs.category);
    if (gs?.discipline) params.set('discipline', gs.discipline);
    if (gs?.subcategory) params.set('subcategory', gs.subcategory);
    if (gs?.language && gs.language !== 'all') params.set('lang', gs.language);
    if (gs?.termScope && gs.termScope !== 'all') params.set('scope', gs.termScope);
    if (gs?.filter && gs.filter !== 'all') params.set('filter', gs.filter);
    if (gs?.page && gs.page > 1) params.set('page', String(gs.page));
    const qs = params.toString();
    return qs ? `/glossary?${qs}` : '/glossary';
  }
  return '/';
}

export function pushRoute(
  view: AppRouteView,
  options?: {
    termId?: string;
    categorySlug?: string;
    glossaryState?: GlossaryQueryState;
    replace?: boolean;
  }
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
