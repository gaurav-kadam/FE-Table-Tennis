const DISPLAY_DATE_LOCALE = 'en-GB';

export function formatDateToDDMMYYYY(value?: string) {
  if (!value) return '—';

  const dateValue = value.split('T')[0];
  const date = new Date(`${dateValue}T00:00:00`);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(DISPLAY_DATE_LOCALE, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function dateStringToLocalDate(value: string) {
  if (!value) return undefined;

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T00:00:00`);
  }

  const [day, month, year] = value.split('/').map(Number);
  if (day && month && year) {
    return new Date(year, month - 1, day);
  }

  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? undefined : parsedDate;
}

export function dateToISODate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateForInput(value?: string) {
  if (!value) return '';
  return formatDateToDDMMYYYY(value);
}

export function displayDateToISODate(value: string) {
  const [day, month, year] = value.split('/');
  return day && month && year ? `${year}-${month}-${day}` : value;
}
