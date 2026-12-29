import type { FilterTab } from '@/components/ui/FilterSearchBar';

export const isUserActive = (user: any) =>
  user.is_active ?? user.role?.is_active ?? false;

export function filterUsers(users: any[], filter: FilterTab, search: string) {
  const query = search.trim().toLowerCase();

  return users.filter((user) => {
    const active = isUserActive(user);
    if (filter === 'active' && !active) return false;
    if (filter === 'inactive' && active) return false;
    if (!query) return true;

    return [user.name, user.email, user.role?.role_name].some((value) =>
      value?.toLowerCase().includes(query),
    );
  });
}
