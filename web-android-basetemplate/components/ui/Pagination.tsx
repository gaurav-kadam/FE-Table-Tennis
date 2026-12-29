import React from 'react';
import { DataTable, Surface, useTheme } from 'react-native-paper';

import { UI_COPY } from '@/constants/ui';
import { commonStyles } from '@/theme/commonStyles';
import { tokens } from '@/theme/token';

interface PaginationProps {
  total: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rowsPerPage: number) => void;
}

export default function Pagination({
  total,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
}: PaginationProps) {
  const theme = useTheme();
  const totalPages = Math.max(1, Math.ceil(total / rowsPerPage));
  const from = total === 0 ? 0 : page * rowsPerPage + 1;
  const to = Math.min((page + 1) * rowsPerPage, total);

  return (
    <Surface
      elevation={0}
      style={[
        commonStyles.paginationContainer,
        {
          backgroundColor: theme.colors.surfaceVariant,
          borderTopColor: theme.colors.outlineVariant,
        },
      ]}
    >
      <DataTable.Pagination
        page={Math.min(page, totalPages - 1)}
        numberOfPages={totalPages}
        onPageChange={onPageChange}
        label={`${from}–${to} of ${total}`}
        numberOfItemsPerPageList={
          tokens.layout.managementTable.pageSizeOptions
        }
        numberOfItemsPerPage={rowsPerPage}
        onItemsPerPageChange={(value) => {
          onRowsPerPageChange(value);
          onPageChange(0);
        }}
        showFastPaginationControls
        selectPageDropdownLabel={UI_COPY.rowsPerPage}
      />
    </Surface>
  );
}
