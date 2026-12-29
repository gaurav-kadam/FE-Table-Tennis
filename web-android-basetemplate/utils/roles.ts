const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const getNormalizedRole = (user: unknown): string => {
  if (!isRecord(user)) return '';

  const role = user.role;
  const nestedRoleName = isRecord(role) && typeof role.role_name === 'string'
    ? role.role_name
    : undefined;
  const roleName = nestedRoleName ?? user.role_name ?? (typeof role === 'string' ? role : '');

  return typeof roleName === 'string' ? roleName.trim().toLowerCase().replace(/[\s_-]/g, '') : '';
};

export const isTimekeeperRole = (role: string): boolean =>
  role.includes('timekeeper') || role.includes('timer');

