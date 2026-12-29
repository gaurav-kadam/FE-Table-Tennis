import ManagementHeader from '@/components/ui/ManagementHeader';
import type { FilterTab } from '@/components/ui/FilterSearchBar';
import { TOURNAMENT_MANAGEMENT_COPY } from '@/constants/tournament';
import { tokens } from '@/theme/token';

type TournamentHeaderProps = {
  isMobile: boolean;
  filter: FilterTab;
  onFilterChange: (value: FilterTab) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onAdd: () => void;
};

export default function TournamentHeader({
  isMobile,
  filter,
  onFilterChange,
  search,
  onSearchChange,
  onAdd,
}: TournamentHeaderProps) {
  return (
    <ManagementHeader
      title={TOURNAMENT_MANAGEMENT_COPY.title}
      isMobile={isMobile}
      filter={filter}
      onFilterChange={onFilterChange}
      search={search}
      onSearchChange={onSearchChange}
      searchPlaceholder="Search tournaments"
      addLabel={TOURNAMENT_MANAGEMENT_COPY.addLabel}
      onAdd={onAdd}
     
      iconOnlySearch
      mobileCompactLayout
      mobileAddLabel="New"
    />
  );
}
