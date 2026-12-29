import * as XLSX from 'xlsx';

export type RosterPlayer = {
  key: number;
  capNumber: number | null;
  firstName: string;
  lastName: string;
};

export function parsePlayerRoster(data: ArrayBuffer | string): RosterPlayer[] {
  const workbook = XLSX.read(data, { type: typeof data === 'string' ? 'base64' : 'array' });
  const sheet = workbook.Sheets.Players;
  if (!sheet) throw new Error('The spreadsheet must contain a Players sheet.');

  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    range: 0,
    blankrows: true,
    defval: '',
  });
  const title = workbook.Sheets[workbook.SheetNames[0]]?.A1?.v;
  if (!String(title ?? '').trim().toUpperCase().includes('TEAM PLAYER LIST')) {
    throw new Error('Cell A1 on the first sheet must contain TEAM PLAYER LIST.');
  }

  const [, headerRow = [], ...playerRows] = rows;
  const headers = headerRow.map((value) =>
    String(value).trim().toLowerCase().replace(/ /g, '_'),
  );
  const capColumn = headers.indexOf('cap_no');
  const firstNameColumn = headers.indexOf('first_name');
  const lastNameColumn = headers.indexOf('last_name');
  const idColumn = headers.findIndex((header) => /addhar|aadhar/.test(header));
  if ([capColumn, firstNameColumn, lastNameColumn, idColumn].includes(-1)) {
    throw new Error('Use the player template with cap number, first name, last name, and Aadhaar columns.');
  }

  const players: RosterPlayer[] = [];
  playerRows.forEach((row, index) => {
    const cap = String(row[capColumn] ?? '').trim();
    const capNumber = Number(cap);
    const firstName = String(row[firstNameColumn] ?? '').trim();
    const lastName = String(row[lastNameColumn] ?? '').trim();
    const id = String(row[idColumn] ?? '').trim();
    if (cap && Number.isFinite(capNumber) && firstName && lastName && id) {
      players.push({ key: index + 3, capNumber: Math.trunc(capNumber), firstName, lastName });
    }
  });
  if (!players.length) throw new Error('Add at least one complete player row to the spreadsheet.');
  return players;
}
