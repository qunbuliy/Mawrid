import { CITY_SOURCE_TERMS } from './sourceCityVocab.ts';
import { TRANSIT_SOURCE_TERMS } from './sourceTransitVocab.ts';
import { VERBS_SOURCE_TERMS } from './sourceVerbsVocab.ts';
import { TermEntry } from '../types/glossary.ts';

export const ALL_SOURCE_EXPANDED_TERMS: TermEntry[] = [
  ...CITY_SOURCE_TERMS,
  ...TRANSIT_SOURCE_TERMS,
  ...VERBS_SOURCE_TERMS,
];

export { CITY_SOURCE_TERMS, TRANSIT_SOURCE_TERMS, VERBS_SOURCE_TERMS };
