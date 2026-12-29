import ManagementHeader from '@/components/ui/ManagementHeader';
import type { FilterTab } from '@/components/ui/FilterSearchBar';
import { USER_MANAGEMENT_COPY } from '@/constants/user';

type UserManagementHeaderProps = {
  isMobile: boolean;
  filter: FilterTab;
  onFilterChange: (value: FilterTab) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onAdd: () => void;
};

export default function UserManagementHeader(
  props: UserManagementHeaderProps,
) {
  return (
    <ManagementHeader
      title={USER_MANAGEMENT_COPY.title}
      isMobile={props.isMobile}
      filter={props.filter}
      onFilterChange={props.onFilterChange}
      search={props.search}
      onSearchChange={props.onSearchChange}
      searchPlaceholder={USER_MANAGEMENT_COPY.searchPlaceholder}
      addLabel={USER_MANAGEMENT_COPY.addLabel}
      onAdd={props.onAdd}
    />
  );
}
