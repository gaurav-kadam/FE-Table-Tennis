import ManagementHeader from '@/components/ui/ManagementHeader';
import type { FilterTab } from '@/components/ui/FilterSearchBar';
import { TEAM_MANAGEMENT_COPY } from '@/constants/team';

type TeamHeaderProps = {
  isMobile: boolean;
  filter: FilterTab;
  onFilterChange: (value: FilterTab) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onAdd: () => void;
};

export default function TeamHeader(props: TeamHeaderProps) {
  return (
    <ManagementHeader
      title={TEAM_MANAGEMENT_COPY.title}
      isMobile={props.isMobile}
      filter={props.filter}
      onFilterChange={props.onFilterChange}
      search={props.search}
      onSearchChange={props.onSearchChange}
      searchPlaceholder={TEAM_MANAGEMENT_COPY.searchPlaceholder}
      addLabel={TEAM_MANAGEMENT_COPY.addLabel}
      onAdd={props.onAdd}
      mobileCompactLayout
      mobileAddLabel="New"
    />
  );
}
