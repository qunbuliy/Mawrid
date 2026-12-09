import {
  CategoryRecord,
  PronunciationFeedback,
  SearchLanguageScope,
  TermEntry,
  TermRevision,
  TermScope,
  TieredSearchResult,
} from '../types/glossary.ts';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export interface TermsResponse {
  terms: TermEntry[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SuggestResponse {
  suggestions: TermEntry[];
  totalMatches: number;
}

export interface TermDetailResponse extends TermEntry {
  related?: TermEntry[];
}

export async function fetchAllTerms(limit = 10000): Promise<TermsResponse> {
  return requestJson<TermsResponse>(`/api/terms?limit=${limit}`);
}

export async function fetchTermsFiltered(params: {
  q?: string;
  category?: string;
  discipline?: string;
  subcategory?: string;
  language?: SearchLanguageScope;
  termScope?: TermScope | 'all';
  hasEgyptian?: boolean;
  hasPlural?: boolean;
  hasVerbForm?: boolean;
  reviewStatus?: string;
  page?: number;
  limit?: number;
  sortBy?: 'english' | 'created' | 'category';
  sortOrder?: 'asc' | 'desc';
}): Promise<TermsResponse> {
  const qs = new URLSearchParams();
  if (params.q) qs.set('q', params.q);
  if (params.category) qs.set('category', params.category);
  if (params.discipline) qs.set('discipline', params.discipline);
  if (params.subcategory) qs.set('subcategory', params.subcategory);
  if (params.language && params.language !== 'all') qs.set('language', params.language);
  if (params.termScope && params.termScope !== 'all') qs.set('termScope', params.termScope);
  if (params.hasEgyptian) qs.set('hasEgyptian', 'true');
  if (params.hasPlural) qs.set('hasPlural', 'true');
  if (params.hasVerbForm) qs.set('hasVerbForm', 'true');
  if (params.reviewStatus) qs.set('reviewStatus', params.reviewStatus);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.sortBy) qs.set('sortBy', params.sortBy);
  if (params.sortOrder) qs.set('sortOrder', params.sortOrder);
  return requestJson<TermsResponse>(`/api/terms?${qs.toString()}`);
}

export async function searchTermsTiered(params: {
  q: string;
  category?: string;
  discipline?: string;
  subcategory?: string;
  language?: SearchLanguageScope;
  termScope?: TermScope | 'all';
  limit?: number;
}): Promise<TieredSearchResult> {
  const qs = new URLSearchParams();
  qs.set('q', params.q.trim());
  if (params.category) qs.set('category', params.category);
  if (params.discipline) qs.set('discipline', params.discipline);
  if (params.subcategory) qs.set('subcategory', params.subcategory);
  if (params.language && params.language !== 'all') qs.set('language', params.language);
  if (params.termScope && params.termScope !== 'all') qs.set('termScope', params.termScope);
  if (params.limit) qs.set('limit', String(params.limit));
  return requestJson<TieredSearchResult>(`/api/terms/search?${qs.toString()}`);
}

export async function fetchTermSuggestions(query: string, limit = 10): Promise<SuggestResponse> {
  const q = query.trim();
  if (!q) return { suggestions: [], totalMatches: 0 };
  return requestJson<SuggestResponse>(
    `/api/terms/suggest?q=${encodeURIComponent(q)}&limit=${limit}`
  );
}

export async function fetchTermByIdOrSlug(
  idOrSlug: string,
  includeRelated = true
): Promise<TermDetailResponse> {
  return requestJson<TermDetailResponse>(
    `/api/terms/${encodeURIComponent(idOrSlug)}${includeRelated ? '?includeRelated=true' : ''}`
  );
}

export async function fetchCategories(includeCounts = true): Promise<{ categories: CategoryRecord[] }> {
  return requestJson<{ categories: CategoryRecord[] }>(
    `/api/categories?includeCounts=${includeCounts ? 'true' : 'false'}`
  );
}

export async function fetchCategoryBySlug(slug: string): Promise<{ category: CategoryRecord }> {
  return requestJson<{ category: CategoryRecord }>(`/api/categories/${encodeURIComponent(slug)}`);
}

export async function createAdminCategory(
  payload: Partial<CategoryRecord>,
  adminToken: string
): Promise<{ category: CategoryRecord }> {
  return requestJson<{ category: CategoryRecord }>('/api/categories', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function updateAdminCategory(
  idOrSlug: string,
  payload: Partial<CategoryRecord>,
  adminToken: string
): Promise<{ category: CategoryRecord }> {
  return requestJson<{ category: CategoryRecord }>(`/api/categories/${encodeURIComponent(idOrSlug)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminCategory(
  idOrSlug: string,
  adminToken: string
): Promise<{ success: boolean }> {
  return requestJson<{ success: boolean }>(`/api/categories/${encodeURIComponent(idOrSlug)}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${adminToken}`,
    },
  });
}

export async function generateTermWithAi(
  query: string,
  category?: string
): Promise<{ term: TermEntry; fromDatabase?: boolean }> {
  return requestJson<{ term: TermEntry; fromDatabase?: boolean }>('/api/generate-term', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, category: category || undefined }),
  });
}

export async function evaluatePronunciation(payload: {
  targetArabic: string;
  targetTransliteration?: string;
  spokenInput: string;
  egyptianArabic?: string;
}): Promise<PronunciationFeedback> {
  return requestJson<PronunciationFeedback>('/api/reader/pronunciation-feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function updateAdminTerm(
  id: string,
  updates: Partial<TermEntry> & { revision_reason?: string },
  adminToken: string
): Promise<TermEntry> {
  return requestJson<TermEntry>(`/api/terms/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify(updates),
  });
}

export async function fetchTermRevisions(
  id: string,
  adminToken: string
): Promise<{ revisions: TermRevision[] }> {
  return requestJson<{ revisions: TermRevision[] }>(
    `/api/terms/${encodeURIComponent(id)}/revisions`,
    {
      headers: { Authorization: `Bearer ${adminToken}` },
    }
  );
}

export async function rollbackTerm(
  id: string,
  revisionId: number,
  adminToken: string
): Promise<{ term: TermEntry; revisions: TermRevision[] }> {
  return requestJson<{ term: TermEntry; revisions: TermRevision[] }>(
    `/api/terms/${encodeURIComponent(id)}/rollback`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ revisionId }),
    }
  );
}
