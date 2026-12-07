import { CITY_SOURCE_TERMS } from './sourceCityVocab.ts';
import { TRANSIT_SOURCE_TERMS } from './sourceTransitVocab.ts';
import { VERBS_SOURCE_TERMS } from './sourceVerbsVocab.ts';
import { CLOTHING_SOURCE_TERMS } from './sourceClothingVocab.ts';
import { CRIME_SOURCE_TERMS } from './sourceCrimeVocab.ts';
import { RELIGION_SOURCE_TERMS } from './sourceReligionVocab.ts';
import { SPORTS_SOURCE_TERMS } from './sourceSportsVocab.ts';
import { TECH_SOURCE_TERMS } from './sourceTechVocab.ts';
import { WAR_SOURCE_TERMS } from './sourceWarVocab.ts';
import { WORK_MONEY_SOURCE_TERMS } from './sourceWorkMoneyVocab.ts';
import { TermEntry } from '../types/glossary.ts';

export const ALL_SOURCE_EXPANDED_TERMS: TermEntry[] = [
  ...CITY_SOURCE_TERMS,
  ...TRANSIT_SOURCE_TERMS,
  ...VERBS_SOURCE_TERMS,
  ...CLOTHING_SOURCE_TERMS,
  ...CRIME_SOURCE_TERMS,
  ...RELIGION_SOURCE_TERMS,
  ...SPORTS_SOURCE_TERMS,
  ...TECH_SOURCE_TERMS,
  ...WAR_SOURCE_TERMS,
  ...WORK_MONEY_SOURCE_TERMS,
];

export {
  CITY_SOURCE_TERMS,
  TRANSIT_SOURCE_TERMS,
  VERBS_SOURCE_TERMS,
  CLOTHING_SOURCE_TERMS,
  CRIME_SOURCE_TERMS,
  RELIGION_SOURCE_TERMS,
  SPORTS_SOURCE_TERMS,
  TECH_SOURCE_TERMS,
  WAR_SOURCE_TERMS,
  WORK_MONEY_SOURCE_TERMS,
};
