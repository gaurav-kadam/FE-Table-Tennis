export const TOURNAMENT_SECTION_OPTIONS = [
  { label: 'Under-15', value: 'Under-15' },
  { label: 'Under-19', value: 'U19' },
  { label: 'Open', value: 'Open' },
];

export const TOURNAMENT_MANAGEMENT_COPY = {
  title: 'Tournament Management',
  searchPlaceholder: 'Search tournament',
  addLabel: 'New Tournament',
};

export const TOURNAMENT_ACTION_COPY = {
  view: 'View',
  matches: 'Matches',
  update: 'Update',
  delete: 'Delete',
};

export const TOURNAMENT_DETAILS_COPY = {
  title: 'Tournament Details',
  fallbackName: 'Tournament',
  back: 'Back to Tournaments',
  loading: 'Loading tournament details…',
  invalid: 'A valid tournament was not provided.',
  loadError: 'Failed to load tournament details.',
  notFound: 'Tournament not found.',
  active: 'Active',
  inactive: 'Inactive',
};

export type TournamentFormData = {
  tournament_name: string;
  start_date: string;
  end_date: string;
  section: string;
  gender: string;
  state: string;
  city: string;
  venue: string;
};

export const EMPTY_TOURNAMENT_FORM: TournamentFormData = {
  tournament_name: '',
  start_date: '',
  end_date: '',
  section: '',
  gender: 'Men',
  state: '',
  city: '',
  venue: '',
};
