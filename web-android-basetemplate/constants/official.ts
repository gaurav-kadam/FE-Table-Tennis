export const OFFICIAL_MANAGEMENT_COPY = {
  title: 'Officials Management',
  searchPlaceholder: 'Search official',
  addLabel: 'New Official',
};

export const OFFICIAL_ACTION_COPY = {
  update: 'Update',
  delete: 'Delete',
};

export type OfficialFormData = {
  tournamentCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNo: string;
  gender: string;
  state: string;
  city: string;
  dob: string;
};

export const EMPTY_OFFICIAL_FORM: OfficialFormData = {
  tournamentCode: '',
  firstName: '',
  lastName: '',
  email: '',
  phoneNo: '',
  gender: 'Men',
  state: '',
  city: '',
  dob: '',
};
