import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';

export type AppRole = 'superadmin' | 'supervisor' | 'admin' | 'scorer' | 'timekeeper';
export type AppPath =
  | '/dashboard'
  | '/tournaments'
  | '/tournament-details'
  | '/create-tournament'
  | '/teams'
  | '/create-team'
  | '/players'
  | '/officials'
  | '/create-official'
  | '/matches'
  | '/create-match'
  | '/MatchScreen'
  | '/users'
  | '/create-user'
  | '/settings';

export type NavItem = {
  name: string;
  path: AppPath;
  icon: ComponentProps<typeof Ionicons>['name'];
};

const MANAGER_PATHS: AppPath[] = [
  '/dashboard', '/tournaments', '/tournament-details', '/create-tournament',
  '/teams', '/create-team', '/players', '/officials', '/create-official', '/matches',
  '/create-match', '/users', '/create-user', '/settings',
];

export const ROLE_PERMISSIONS: Record<AppRole, AppPath[]> = {
  superadmin: MANAGER_PATHS,
  supervisor: MANAGER_PATHS,
  admin: [...MANAGER_PATHS.filter((path) => !['/users', '/create-user'].includes(path)), '/MatchScreen'],
  scorer: ['/matches', '/MatchScreen', '/settings'],
  timekeeper: ['/matches', '/MatchScreen', '/settings'],
};

export const NAV_ITEMS: NavItem[] = [
  { name: 'Dashboard', icon: 'grid-outline', path: '/dashboard' },
  { name: 'Tournaments', icon: 'trophy-outline', path: '/tournaments' },
  { name: 'Teams', icon: 'people-outline', path: '/teams' },
  { name: 'Players', icon: 'person-outline', path: '/players' },
  { name: 'Officials', icon: 'shield-checkmark-outline', path: '/officials' },
  { name: 'Matches', icon: 'football-outline', path: '/matches' },
  { name: 'Users', icon: 'people-circle-outline', path: '/users' },
];

export const normalizeRole = (role?: string | null): AppRole | null => {
  const normalized = (role || '').trim().toLowerCase().replace(/\s+/g, '');
  if (normalized.includes('timekeeper')) return 'timekeeper';
  if (normalized === 'superadmin') return 'superadmin';
  if (normalized === 'supervisor') return 'supervisor';
  if (normalized === 'admin') return 'admin';
  if (normalized === 'scorer') return 'scorer';
  return null;
};

export const canAccessPath = (role: AppRole | null, pathname: string) =>
  Boolean(role && ROLE_PERMISSIONS[role].includes(pathname.split('?')[0] as AppPath));

export const defaultPathForRole = (role: AppRole | null): AppPath =>
  role === 'scorer' || role === 'timekeeper' ? '/matches' : '/dashboard';
