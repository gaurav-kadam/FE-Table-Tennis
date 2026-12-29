export type Tournament = {
  tournament_code?: string;
};

export type GroupKnockoutDrawBuilderProps = {
  isMobile?: boolean;
  teams?: any[];
  tournament?: Tournament;
};

export type DrawGroup = {
  name: string;
  slots: number[];
};

export type SelectOption = {
  label: string;
  value: string;
};

export type KnockoutMatch = {
  matchIndex: number;
  slotA: number;
  slotB: number;
};

export type KnockoutRound = {
  name: string;
  matches: KnockoutMatch[];
};

export type KnockoutSide = 'A' | 'B';
