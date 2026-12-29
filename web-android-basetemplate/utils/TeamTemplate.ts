// src/utils/teamTemplate.ts

import XLSX from 'xlsx-js-style';
import { Platform, Alert } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

// STYLING CONSTANTS
const BLACK = '000000';
const LIGHT_GRAY = 'D9D9D9';

const thinBorder = {
  style: 'thin',
  color: { rgb: BLACK },
};

const THIN_BORDER = {
  top: thinBorder,
  bottom: thinBorder,
  left: thinBorder,
  right: thinBorder,
};

// CELL STYLES
const titleHeaderStyle: any = {
  font: {
    bold: true,
    sz: 14,
    name: 'Arial',
  },
  alignment: {
    horizontal: 'center',
    vertical: 'center',
  },
  fill: {
    fgColor: { rgb: LIGHT_GRAY },
    patternType: 'solid',
  },
  border: THIN_BORDER,
};

const columnHeaderStyle: any = {
  font: {
    bold: true,
    sz: 10,
    name: 'Arial',
  },
  alignment: {
    horizontal: 'center',
    vertical: 'center',
    wrapText: true,
  },
  fill: {
    fgColor: { rgb: LIGHT_GRAY },
    patternType: 'solid',
  },
  border: THIN_BORDER,
};

const centerDataStyle: any = {
  font: {
    sz: 9,
    name: 'Arial',
  },
  alignment: {
    horizontal: 'center',
    vertical: 'center',
  },
  border: THIN_BORDER,
  z: '@',
};

const leftDataStyle: any = {
  font: {
    sz: 9,
    name: 'Arial',
  },
  alignment: {
    horizontal: 'left',
    vertical: 'center',
  },
  border: THIN_BORDER,
};

// HELPER FUNCTIONS
function setCell(
  ws: any,
  address: string,
  value: string | number,
  style: any = {},
  forceString: boolean = false
) {
  ws[address] = {
    v: value,
    t: forceString ? 's' : (typeof value === 'number' ? 'n' : 's'),
    z: forceString ? '@' : undefined,
    s: style,
  };
}

function mergeCellsWithBorder(ws: any, range: string, style: any = {}) {
  const decoded = XLSX.utils.decode_range(range);

  for (let r = decoded.s.r; r <= decoded.e.r; r++) {
    for (let c = decoded.s.c; c <= decoded.e.c; c++) {
      const address = XLSX.utils.encode_cell({ r, c });

      if (!ws[address]) {
        ws[address] = { v: '', t: 's', s: style };
      } else {
        ws[address].s = { ...ws[address].s, ...style };
      }
    }
  }

  if (!ws['!merges']) {
    ws['!merges'] = [];
  }
  ws['!merges'].push(decoded);
}

/**
 * Generates the styled XLSX Workbook instance
 */
export function generatePlayerTemplateWorkbook(): any {
  const workbook = XLSX.utils.book_new();
  const ws: any = {};

  // Define total dimensions (Row 1 to 16, Col A to E)
  ws['!ref'] = 'A1:E16';

  // Set column widths
  ws['!cols'] = [
    { wch: 12 }, // Cap no
    { wch: 20 }, // first name
    { wch: 20 }, // last Name
    { wch: 22, z: '@' }, // addharcard no
    { wch: 14 }, // status
  ];

  // Set row heights
  ws['!rows'] = [
    { hpt: 28 }, // Row 1: Main Team Title Header
    { hpt: 22 }, // Row 2: Sub-headers (Column Names)
    ...Array(14).fill({ hpt: 20 }), // Rows 3 to 16: Player Data (Cap 1 to 14)
  ];

  // 1. MAIN TEAM HEADER (Row 1: Merged A1 to E1)
  setCell(ws, 'A1', 'TEAM PLAYER LIST', titleHeaderStyle);
  mergeCellsWithBorder(ws, 'A1:E1', titleHeaderStyle);

  // 2. SUB-HEADERS (Row 2: A2 to E2)
  const subHeaders = ['Cap no', 'first name', 'last Name', 'addharcard no', 'status'];
  subHeaders.forEach((header, colIndex) => {
    const cellAddress = XLSX.utils.encode_cell({ r: 1, c: colIndex }); // r: 1 is Row 2
    setCell(ws, cellAddress, header, columnHeaderStyle);
  });

  // 3. PLAYER DATA SLOTS (Rows 3 to 16 for Cap No 1 to 14)
  for (let capNo = 1; capNo <= 14; capNo++) {
    const rowIndex = capNo + 2; // Cap 1 -> Row 3, Cap 14 -> Row 16

    // Col A: Cap no
    setCell(ws, `A${rowIndex}`, capNo, centerDataStyle);

    // Col B: First Name
    setCell(ws, `B${rowIndex}`, '', leftDataStyle);

    // Col C: Last Name
    setCell(ws, `C${rowIndex}`, '', leftDataStyle);

    // Col D: Addharcard No (Forced as string cell type)
    setCell(ws, `D${rowIndex}`, '', centerDataStyle, true);

    // Col E: Status
    setCell(ws, `E${rowIndex}`, '', centerDataStyle);
  }

  XLSX.utils.book_append_sheet(workbook, ws, 'Players');
  return workbook;
}

/**
 * Downloads/saves the generated player template across Web, Android, and iOS.
 */
export async function downloadPlayerTemplateXLSX(
  filename: string = 'players_template.xlsx',
): Promise<void> {
  try {
    const workbook = generatePlayerTemplateWorkbook();

    // WEB PLATFORM
    if (Platform.OS === 'web') {
      XLSX.writeFile(workbook, filename);
      return;
    }

    // MOBILE PLATFORMS (ANDROID / IOS)
    const base64 = XLSX.write(workbook, {
      type: 'base64',
      bookType: 'xlsx',
    }) as string;

    const targetDirectory = FileSystem.cacheDirectory || FileSystem.documentDirectory;
    if (!targetDirectory) throw new Error('No writable directory for the player template.');
    const fileUri = `${targetDirectory}${filename}`;

    await FileSystem.writeAsStringAsync(fileUri, base64, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType:
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        dialogTitle: 'Download Player Template',
        UTI: 'com.microsoft.excel.xlsx',
      });
    } else {
      Alert.alert('Success', 'Player template generated successfully.');
    }
  } catch (error) {
    console.error('Failed to generate Excel template:', error);
    if (Platform.OS === 'web') {
      alert('An error occurred while generating the Excel template.');
    } else {
      Alert.alert('Error', 'An error occurred while generating the Excel template.');
    }
  }
}
