export const USER_MODAL_COPY = {
  deleteTitle: 'Delete User',
  deleteConfirmation: 'Are you sure you want to delete this user?',
  cancel: 'Cancel',
  delete: 'Delete',
  editTitle: 'Edit User',
  createTitle: 'Create User',
  editDescription: 'Update user information',
  createDescription: 'Create new user account',
  requiredError: 'All fields are required',
  genericError: 'Something went wrong',
  updating: 'Updating...',
  creating: 'Creating...',
  update: 'Update User',
  create: 'Create User',
  roleLabel: 'User Type',
  rolePlaceholder: 'Select User Type',
};

export const PROFILE_MODAL_COPY = {
  title: 'Account Information',
  fullName: 'Full Name',
  email: 'Email Address',
  role: 'Role',
  close: 'Close Details',
};

export const USER_MANAGEMENT_COPY = {
  title: 'User Management',
  searchPlaceholder: 'Search user',
  addLabel: 'New User',
  unknown: 'Unknown User',
  empty: 'No users found',
  active: 'Active',
  inactive: 'Inactive',
  role: 'Role',
  actions: 'Actions',
  rowsPerPage: 'Rows per page',
};

export const USER_ACTION_COPY = {
  update: 'Update',
  delete: 'Delete',
};

export type UserFormData = {
  name: string;
  email: string;
  password: string;
  roleId: string;
};

export const EMPTY_USER_FORM: UserFormData = {
  name: '',
  email: '',
  password: '',
  roleId: '',
};
