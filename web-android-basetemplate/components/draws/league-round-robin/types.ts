export type Tournament = {
  tournament_code?: string;
};

export type LeagueDrawBuilderProps = {
  isMobile?: boolean;
  teams?: any[];
  tournament?: Tournament;
};

export type SelectOption = {
  label: string;
  value: string;
};

export type LeagueFixture = {
  matchNo: number;
  whiteTeam: string;
  blueTeam: string;
};
