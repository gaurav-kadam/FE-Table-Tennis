export const TEAM_MANAGEMENT_COPY = {
  title: 'Teams Management',
  searchPlaceholder: 'Search team',
  addLabel: 'New Team',
};

export const TEAM_ACTION_COPY = {
  update: 'Update',
  delete: 'Delete',
};

export const TEAM_SECTION_OPTIONS = [
  { label: 'Under-15', value: 'Under-15' },
  { label: 'Under-19', value: 'U19' },
  { label: 'Open', value: 'Open' },
];

export type TeamFormData = {
  /** Legacy dropdown value kept until the form switches to numeric IDs. */
  tournamentCode: string;
  /** Table Tennis form values used by the JSON API adapter. */
  tournamentId?: number;
  playerIds?: number[];
  teamName: string;
  shortName: string;
  state: string;
  city: string;
  gender: string;
  section: string;
  headCoach: string;
  coach: string;
  manager: string;
  /** Legacy UI-only field; never sent in the Team API request. Removed with the form migration. */
  playerFile: any;
};

export const EMPTY_TEAM_FORM: TeamFormData = {
  tournamentCode: '',
  teamName: '',
  shortName: '',
  state: '',
  city: '',
  gender: 'Men',
  section: '',
  headCoach: '',
  coach: '',
  manager: '',
  playerFile: null,
};
