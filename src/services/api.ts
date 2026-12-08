import { PronunciationFeedback, TermEntry, TermRevision } from '../types/glossary.ts';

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
