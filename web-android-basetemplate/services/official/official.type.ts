export interface Official {
  id: number;
  official_name: string;
  official_code: string;
  role_title?: string | null;
  mobile?: string | null;
  email?: string | null;
  gender?: string | null;
  state?: string | null;
  city?: string | null;
  date_of_birth?: string | null;
  is_active: boolean;
}
