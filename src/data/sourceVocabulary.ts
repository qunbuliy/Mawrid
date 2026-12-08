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
import { BULK_CITY_TRANSIT_TERMS } from './bulkCityTransit.ts';
import { BULK_VERBS_TERMS } from './bulkVerbs.ts';
import { BULK_CLOTHING_TERMS } from './bulkClothing.ts';
import { BULK_CRIME_TERMS } from './bulkCrime.ts';
import { BULK_RELIGION_TERMS } from './bulkReligion.ts';
import { BULK_SPORTS_TERMS } from './bulkSports.ts';
import { BULK_TECHNOLOGY_TERMS } from './bulkTechnology.ts';
import { BULK_WAR_TERMS } from './bulkWar.ts';
import { BULK_WORK_MONEY_TERMS } from './bulkWorkMoney.ts';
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
  ...BULK_CITY_TRANSIT_TERMS,
  ...BULK_VERBS_TERMS,
  ...BULK_CLOTHING_TERMS,
  ...BULK_CRIME_TERMS,
  ...BULK_RELIGION_TERMS,
  ...BULK_SPORTS_TERMS,
  ...BULK_TECHNOLOGY_TERMS,
  ...BULK_WAR_TERMS,
  ...BULK_WORK_MONEY_TERMS,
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
  BULK_CITY_TRANSIT_TERMS,
  BULK_VERBS_TERMS,
  BULK_CLOTHING_TERMS,
  BULK_CRIME_TERMS,
  BULK_RELIGION_TERMS,
  BULK_SPORTS_TERMS,
  BULK_TECHNOLOGY_TERMS,
  BULK_WAR_TERMS,
  BULK_WORK_MONEY_TERMS,
};
