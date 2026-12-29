import ManagementHeader from '@/components/ui/ManagementHeader';
import type { FilterTab } from '@/components/ui/FilterSearchBar';
import { OFFICIAL_MANAGEMENT_COPY } from '@/constants/official';

type OfficialsHeaderProps = {
  isMobile: boolean;
  filter: FilterTab;
  onFilterChange: (value: FilterTab) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onAdd: () => void;
};

export default function OfficialsHeader(props: OfficialsHeaderProps) {
  return (
    <ManagementHeader
      title={OFFICIAL_MANAGEMENT_COPY.title}
      isMobile={props.isMobile}
      filter={props.filter}
      onFilterChange={props.onFilterChange}
      search={props.search}
      onSearchChange={props.onSearchChange}
      searchPlaceholder={OFFICIAL_MANAGEMENT_COPY.searchPlaceholder}
      addLabel={OFFICIAL_MANAGEMENT_COPY.addLabel}
      onAdd={props.onAdd}
      mobileCompactLayout
      mobileAddLabel="New"
    />
  );
}
