import ManagementHeader from '@/components/ui/ManagementHeader';
import type { FilterTab } from '@/components/ui/FilterSearchBar';
import { MATCH_MANAGEMENT_COPY } from '@/constants/match';

type MatchesHeaderProps = {
  isMobile: boolean;
  filter: FilterTab;
  onFilterChange: (value: FilterTab) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onAdd?: () => void;
};

export default function MatchesHeader(props: MatchesHeaderProps) {
  return (
    <ManagementHeader
      title={MATCH_MANAGEMENT_COPY.title}
      isMobile={props.isMobile}
      filter={props.filter}
      onFilterChange={props.onFilterChange}
      search={props.search}
      onSearchChange={props.onSearchChange}
      searchPlaceholder={MATCH_MANAGEMENT_COPY.searchPlaceholder}
      addLabel={MATCH_MANAGEMENT_COPY.addLabel}
      onAdd={props.onAdd}
      activeLabel="Incomplete"
      inactiveLabel="Complete"
      mobileCompactLayout
      mobileAddLabel="New"
    />
  );
}
