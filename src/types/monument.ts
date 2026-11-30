export type CountryId =
  | 'egypt'
  | 'jordan'
  | 'saudi'
  | 'syria'
  | 'lebanon'
  | 'tunisia';

export type DrawingVariant =
  | 'hypostyle'
  | 'rock-temple'
  | 'citadel-domes'
  | 'oval-plaza'
  | 'desert-bath'
  | 'mountain-fort'
  | 'mudbrick-palace'
  | 'rawshan-facade'
  | 'rock-art'
  | 'citadel-bridge'
  | 'courtyard-mosque'
  | 'glacis-fortress'
  | 'obelisk-temple'
  | 'hippodrome-arch'
  | 'sea-castle'
  | 'punic-harbor'
  | 'amphitheater'
  | 'capitol-columns';

export interface CountryInfo {
  id: CountryId;
  name: string;
  order: number;
  region: string;
  tagline: string;
}

export interface ArchitecturalElement {
  id: string;
  title: string;
  dimension: string;
  material: string;
  description: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface MonumentStation {
  id: string;
  order: number;
  countryId: CountryId;
  orderInCountry: number;
  name: string;
  subtitle: string;
  country: string;
  city: string;
  era: string;
  civilization: string;
  unescoYear: string;
  imagePath?: string;
  drawingVariant?: DrawingVariant;
  imageAlt: string;
  coordinates: string;
  summary: string;
  archaeologicalInfo: {
    overview: string;
    historicalSignificance: string;
    discoveryNote: string;
    facts: {
      label: string;
      value: string;
    }[];
  };
  architecturalInfo: {
    engineeringOverview: string;
    structuralSystem: string;
    materials: string;
    dimensions: {
      label: string;
      value: string;
    }[];
    elements: ArchitecturalElement[];
  };
  quiz: QuizQuestion[];
}

export interface ExpeditionProgress {
  currentStationId: string;
  unlockedByCountry: Record<CountryId, number>;
  completedStationIds: string[];
  answeredQuestions: Record<
    string,
    {
      selectedIndex: number;
      isCorrect: boolean;
      attempts: number;
    }
  >;
  exploredElements: string[];
  activeTabByStation: Record<string, 'archaeology' | 'architecture' | 'quiz'>;
  lastSavedAt: string;
}
