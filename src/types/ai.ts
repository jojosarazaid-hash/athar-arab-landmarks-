import { CountryId } from './monument';

export type TripType =
  | 'عائلية'
  | 'تعليمية'
  | 'تاريخية'
  | 'معمارية'
  | 'مناسبة لذوي الهمم'
  | 'سياحة مستدامة';

export const TRIP_TYPES: TripType[] = [
  'عائلية',
  'تعليمية',
  'تاريخية',
  'معمارية',
  'مناسبة لذوي الهمم',
  'سياحة مستدامة',
];

export interface TripPlannerRequest {
  countries: CountryId[];
  durationDays: number;
  audience: string;
  tripType: TripType;
  preferences: string;
}

export interface TripStopPlan {
  stationId: string;
  stationName: string;
  countryName: string;
  city: string;
  suggestedDuration: string;
  reason: string;
  educationalOrTourismBenefit: string;
  heritagePreservationTip: string;
  accessibilityOrKidsNote?: string;
}

export interface TripDayPlan {
  dayNumber: number;
  dayTitle: string;
  stops: TripStopPlan[];
}

export interface GeneratedTripPlan {
  tripTitle: string;
  selectedCountries: string[];
  tripType: TripType;
  audience: string;
  durationDays: number;
  days: TripDayPlan[];
  audienceGuidanceNote?: string;
  sustainabilitySummary: string;
  disclaimer: string;
}

export interface GuideQuestionRequest {
  stationId: string;
  question: string;
}

export interface GuideQuestionResponse {
  stationId: string;
  stationName: string;
  answer: string;
  insufficientData: boolean;
  disclaimer: string;
}

export interface ClassroomWorksheetEntry {
  groupLabel: string;
  countryName: string;
  monumentName: string;
  keyTakeaway: string;
  aiContribution: string;
  verificationMethod: string;
  preservationIdea: string;
  updatedAt: string;
}
