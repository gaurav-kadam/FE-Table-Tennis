import XLSX from 'xlsx-js-style';
import { Platform, Alert } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export interface LogEntry {
  time: string;
  player: number | null;
  team: string;
  type: string;
  score: string;
  quarter: number;
}

export interface PlayerEntry {
  cap_no: number | null;
  first_name: string;
  last_name: string;
}

export interface MatchOfficials {
  referee1?: string;
  referee2?: string;
  timekeeper1?: string;
  timekeeper2?: string;
  goalJudge1?: string;
  goalJudge2?: string;
  digitalScorer?: string;
}

export interface MatchMeta {
  matchDate?: string;
  matchNo?: string | number;
  gender?: string;
  venue?: string;
  quarterScores?: {
    white: [number, number, number, number];
    blue: [number, number, number, number];
  };
  whiteCoach?: string;
  blueCoach?: string;
  matchOfficials?: MatchOfficials;
}



const BLK         = '000000';
const GRAY_TITLE  = 'BFBFBF';
const GRAY_HDR    = 'D9D9D9';

const thin   = { style: 'thin',   color: { rgb: BLK } };
const medium = { style: 'medium', color: { rgb: BLK } };

const THIN_ALL: any = { top: thin, bottom: thin, left: thin, right: thin };
const MED_ALL: any  = { top: medium, bottom: medium, left: medium, right: medium };

// ── Named cell-style objects ──────────────────────────────────────────────────

const sTitle: any = {
  font: { bold: true, sz: 14, name: 'Arial' },
  alignment: { horizontal: 'center', vertical: 'center' },
  fill: { fgColor: { rgb: GRAY_TITLE }, patternType: 'solid' },
};

const sSecHdr: any = {
  font: { bold: true, sz: 10, name: 'Arial' },
  alignment: { horizontal: 'center', vertical: 'center' },
  fill: { fgColor: { rgb: GRAY_HDR }, patternType: 'solid' },
  border: THIN_ALL,
};

const header: any = {
  font: { bold: true, sz: 10, name: 'Arial' },
  alignment: { horizontal: 'center', vertical: 'center' },
  fill: { fgColor: { rgb: GRAY_HDR }, patternType: 'solid' },
};

const sColHdr: any = {
  font: { bold: true, sz: 9, name: 'Arial' },
  alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
  fill: { fgColor: { rgb: GRAY_HDR }, patternType: 'solid' },
  border: THIN_ALL,
};

const sRawHdr: any = {
  font: { bold: true, sz: 10, name: 'Arial' },
  alignment: { horizontal: 'center', vertical: 'center' },
  fill: { fgColor: { rgb: GRAY_HDR }, patternType: 'solid' },
  border: THIN_ALL,
};

const sBoldDetail: any = {
  font: { bold: true, sz: 9, name: 'Arial' },
  alignment: { horizontal: 'left', vertical: 'center' },
  
};

const sData: any = {
  font: { sz: 9, name: 'Arial' },
  alignment: { horizontal: 'left', vertical: 'center' },
  border: THIN_ALL,
};

const sDataCtr: any = {
  font: { sz: 9, name: 'Arial' },
  alignment: { horizontal: 'center', vertical: 'center' },
  border: THIN_ALL,
};

const sTotalLabel: any = {
  font: { bold: true, sz: 9, name: 'Arial' },
  alignment: { horizontal: 'left', vertical: 'center' },
  border: THIN_ALL,
};

const sTotalData: any = {
  font: { bold: true, sz: 9, name: 'Arial' },
  alignment: { horizontal: 'center', vertical: 'center' },
  border: THIN_ALL,
};

const sSmall: any = {
  font: { sz: 8, name: 'Arial' },
  alignment: { horizontal: 'left', vertical: 'center', wrapText: true },
  border: THIN_ALL,
};

const sEmpty: any = {
  border: THIN_ALL,
};

function s(ws: any, addr: string, v: string | number, styles?: any) {
  ws[addr] = {
    v,
    t: typeof v === 'number' ? 'n' : 's',
    s: styles || {},
  };
}

function sc(ws: any, r: number, c: number, v: string | number, styles?: any) {
  s(ws, XLSX.utils.encode_cell({ r, c }), v, styles);
}

function merge(ws: any, ref: string) {
  if (!ws['!merges']) ws['!merges'] = [];
  ws['!merges'].push(XLSX.utils.decode_range(ref));
}

function fillRange(ws: any, r1: number, c1: number, r2: number, c2: number, style: any = sEmpty) {
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      if (!ws[addr]) {
        ws[addr] = { v: '', t: 's', s: style };
      }
    }
  }
}

// Insert at the bottom of excelUtils.ts (around line 150)

export interface ScoresheetJsonPayload {
  matchCode: string;
  meta: MatchMeta & {
    whiteTeamName: string;
    blueTeamName: string;
    finalScore: {
      white: number;
      blue: number;
    };
    winner: string;
  };
  rosters: {
    whitePlayers: PlayerEntry[];
    bluePlayers: PlayerEntry[];
  };
  formattedLogs: LogEntry[];
  rawLogs: any[];
}

export function buildScoresheetJsonPayload(
  matchCode: string,
  meta: MatchMeta,
  whiteTeamName: string,
  blueTeamName: string,
  scoreA: number,
  scoreB: number,
  winnerTeamName: string,
  whitePlayers: PlayerEntry[],
  bluePlayers: PlayerEntry[],
  formattedLogs: LogEntry[],
  rawLogs: any[]
): ScoresheetJsonPayload {
  return {
    matchCode,
    meta: {
      ...meta,
      whiteTeamName,
      blueTeamName,
      finalScore: {
        white: scoreA,
        blue: scoreB,
      },
      winner: winnerTeamName,
    },
    rosters: {
      whitePlayers,
      bluePlayers,
    },
    formattedLogs,
    rawLogs,
  };
}

// ─── Main workbook builder ────────────────────────────────────────────────────
export function generateMatchWorkbook(
  logs: LogEntry[] = [],
  whitePlayers: PlayerEntry[] = [],
  bluePlayers: PlayerEntry[] = [],
  whiteTeamName = '',
  blueTeamName = '',
  meta: MatchMeta = {},
  rawLogs: any[] = [] 
): any {
  const wb = XLSX.utils.book_new();
  const ws: any = {};

  ws['!ref'] = 'A1:AD39';

  // ── Column widths (A–AF, 32 columns) ──────────────────────────────────────────
  ws['!cols'] = [
    { wch: 5 },  { wch: 20 }, { wch: 4 },  { wch: 4 },  { wch: 4 },   // A–E
    { wch: 5 },  { wch: 5 },  { wch: 5 },  { wch: 5 },  { wch: 6 },   // F–J                                                     // K   (Total Penalty Goals, white)
    { wch: 7 },  { wch: 8 },  { wch: 8 },  { wch: 14 }, { wch: 6 },   // L–P
    { wch: 7 },  { wch: 8 },  { wch: 8 },  { wch: 14 }, { wch: 6 },   // Q–U
    { wch: 5 },  { wch: 20 }, { wch: 4 },  { wch: 4 },  { wch: 4 },   // V–Z
    { wch: 5 },  { wch: 5 },  { wch: 5 },  { wch: 5 },  { wch: 6 },   // AA–AE                                                       // AF  (Total Penalty Goals, blue)
  ];

  // ── Row heights ───────────────────────────────────────────────────────────────
  ws['!rows'] = [
    { hpt: 30 }, // Row 1  – title
    { hpt: 18 }, // Row 2  – section sub-labels
    { hpt: 18 }, // Row 3  – timeline column headers
    { hpt: 15 }, // Row 4
    { hpt: 15 }, // Row 5
    { hpt: 15 }, // Row 6
    { hpt: 15 }, // Row 7
    { hpt: 15 }, // Row 8
    { hpt: 15 }, // Row 9
    { hpt: 15 }, // Row 10
    { hpt: 15 }, // Row 11 – spacer
    { hpt: 15 }, // Row 12 – team names
    { hpt: 15 }, // Row 13 – spacer
    { hpt: 15 }, // Row 14 – cap colours
    { hpt: 15 }, // Row 15 – spacer
    { hpt: 15 }, // Row 16 – coaches
    { hpt: 15 }, // Row 17 – spacer
    { hpt: 18 }, // Row 18 – roster group headers
    { hpt: 18 }, // Row 19 – roster quarter sub-labels
    ...Array(14).fill({ hpt: 16 }), // Rows 20–33 – player rows
    { hpt: 16 }, // Row 34 – TOTAL
    { hpt: 15  }, // Row 35 – spacer
    { hpt: 18 }, // Row 36 – bottom section headers
    { hpt: 18 }, // Row 37 – bottom sub-headers
    { hpt: 16 }, // Row 38
    { hpt: 16 }, // Row 39
  ];

  // White roster table: rows 18–34 (r:17–33), cols A–K (c:0–10)
  fillRange(ws, 17, 0, 33, 10);
  // Blue roster table: rows 18–34 (r:17–33), cols V–AF (c:21–31)
  fillRange(ws,17,20,33,29);
  // Timeline area: rows 3–34 (r:2–33), cols L–U (c:11–20)
  fillRange(ws,2,10,33,19);
  // Bottom RESULT block: rows 36–39 (r:35–38), cols B–G (c:1–6)
  fillRange(ws, 35, 1, 38, 6);
  // Bottom TIME OUT (left): rows 36–39 (r:35–38), cols I–L (c:8–11)
  fillRange(ws, 35, 8, 38, 9);
  // Bottom ABBREVIATIONS: rows 36–39 (r:35–38), cols O–T (c:14–19)
  fillRange(ws, 35, 14, 38, 19);
  // Bottom TIME OUT (right): rows 36–39 (r:35–38), cols X–AA (c:23–26)
  fillRange(ws, 35, 23, 38, 24);
  // Bottom CONFIRMATION: rows 36–39 (r:35–38), cols AB–AF (c:27–31)
  // fillRange(ws, 35, 27, 38, 31);

  // ── Row 1: Title ──────────────────────────────────────────────────────────────
  s(ws, 'A1', 'WATER POLO SCORESHEET',sTitle );
  merge(ws, 'A1:AD1');

  // ── Row 2: Section sub-labels ─────────────────────────────────────────────────
  s(ws, 'K2', 'Match Logs', header);
  merge(ws, 'K2:T2');
  s(ws, 'U2', '', header);
  merge(ws, 'U2:AD2');
  s(ws, 'A2', '', header);

  // ── Row 3: Timeline column headers (L3:U3, cols 11–20) ───────────────────────
  ['Time', 'Player', 'Colour', 'Comment', 'Score',
   'Time', 'Player', 'Colour', 'Comment', 'Score'].forEach((h, i) => {
    sc(ws, 2, 10 + i, h, sColHdr);
  });

  
  const {
    matchDate = '', matchNo = '', gender = '', venue = '', quarterScores,
    whiteCoach = '', blueCoach = '', matchOfficials = {},
  } = meta;


  const {
    referee1 = '', referee2 = '', timekeeper1 = '', timekeeper2 = '',
    goalJudge1 = '', goalJudge2 = '', digitalScorer = '',
  } = matchOfficials;

  s(ws, 'A4',  `VENUE : ${venue}`,           sBoldDetail); 
  s(ws, 'A5',  `MATCH DATE : ${matchDate}`,  sBoldDetail); 
  s(ws, 'A6',  `MATCH NO. : ${matchNo}`,     sBoldDetail); 
  s(ws, 'A7', `GENDER : ${gender}`,         sBoldDetail); 

  merge(ws, 'A2:J2');
  merge(ws, 'A3:J3');
  merge(ws, 'A4:J4');
  merge(ws, 'A5:J5');
  merge(ws, 'A6:J6');
  merge(ws, 'A7:J7');
  merge(ws, 'A8:J8');
  merge(ws, 'A9:J9');
  merge(ws, 'A10:J10');
  merge(ws, 'A11:J11');
  merge(ws, 'A12:J12');
  merge(ws, 'A13:J13');
  merge(ws, 'A14:J14');
  merge(ws, 'A15:J15');
  merge(ws, 'A16:J16');
  merge(ws, 'A17:J17');

  merge(ws, 'U3:AD3');
  merge(ws, 'U4:AD4');
  merge(ws, 'U5:AD5');
  merge(ws, 'U6:AD6');
  merge(ws, 'U7:AD7');
  merge(ws, 'U8:AD8');
  merge(ws, 'U9:AD9');
  merge(ws, 'U10:AD10');
  merge(ws, 'U11:AD11');
  merge(ws, 'U12:AD12');
  merge(ws, 'U13:AD13');
  merge(ws, 'U14:AD14');
  merge(ws, 'U15:AD15');
  merge(ws, 'U16:AD16');
  merge(ws, 'U17:AD17');

  s(ws, 'U4',  `REFEREE 1      : ${referee1}`,      sBoldDetail);
  s(ws, 'U5',  `REFEREE 2      : ${referee2}`,      sBoldDetail);
  s(ws, 'U6',  `TIMEKEEPER 1   : ${timekeeper1}`,   sBoldDetail); 
  s(ws, 'U7',  `TIMEKEEPER 2   : ${timekeeper2}`,   sBoldDetail); 
  s(ws, 'U8',  `GOAL JUDGE 1   : ${goalJudge1}`,    sBoldDetail); 
  s(ws, 'U9',  `GOAL JUDGE 2   : ${goalJudge2}`,    sBoldDetail); 
  s(ws, 'U10', `DIGITAL SCORER : ${digitalScorer}`, sBoldDetail); 


  s(ws, 'A14', `TEAM NAME: ${whiteTeamName}`, sBoldDetail); 
  s(ws, 'U14', `TEAM NAME: ${blueTeamName}`,  sBoldDetail);
  s(ws, 'A15', 'CAP COLOUR : WHITE',      sBoldDetail);
  s(ws, 'U15', 'CAP COLOUR : BLUE',       sBoldDetail);
  s(ws, 'A16', `COACH NAME: ${whiteCoach}`,   sBoldDetail); 
  s(ws, 'U16', `COACH NAME: ${blueCoach}`,    sBoldDetail); merge(ws, 'U16:AD16');

  s(ws, 'A18',  'No.',                  sColHdr); merge(ws, 'A18:A19');
  s(ws, 'B18',  'Player',               sColHdr); merge(ws, 'B18:B19');
  s(ws, 'C18',  'Major Fouls',          sColHdr); merge(ws, 'C18:E18');
  s(ws, 'F18',  'Goals by Qtr',         sColHdr); merge(ws, 'F18:I18');
  s(ws, 'J18',  'Total',                sColHdr); merge(ws, 'J18:J19');
  

  s(ws, 'U18',  'No.',                  sColHdr); merge(ws, 'U18:U19');
  s(ws, 'V18',  'Player',               sColHdr); merge(ws, 'V18:V19');
  s(ws, 'W18',  'Major Fouls',          sColHdr); merge(ws, 'W18:Y18');
  s(ws, 'Z18', 'Goals by Qtr',         sColHdr); merge(ws, 'Z18:AC18');
  s(ws, 'AD18', 'Total',                sColHdr); merge(ws, 'AD18:AD19');
  

  // Row 19: Quarter sub-labels (r:18 = row 19)
  [1, 2, 3].forEach((n, i)    => sc(ws, 18, 2  + i, n, sColHdr)); // C19, D19, E19
  [1, 2, 3, 4].forEach((n, i) => sc(ws, 18, 5  + i, n, sColHdr)); // F19, G19, H19, I19
  [1, 2, 3].forEach((n, i) => sc(ws, 18, 22 + i, n, sColHdr)); // X19, Y19, Z19
  [1, 2, 3, 4].forEach((n, i) => sc(ws, 18, 25 + i, n, sColHdr)); // AA19, AB19, AC19, AD19

  // ── Rows 20–33: Cap numbers & player names ────────────────────────────────────
  for (let cap = 1; cap <= 14; cap++) {
    const r = 19 + cap - 1; // Excel rows 20-33 → SheetJS r:19–32
    sc(ws, r, 0,  cap, sDataCtr); // Col A
    sc(ws, r, 20, cap, sDataCtr); // Col V
    const white = whitePlayers.find((player) => Number(player.cap_no) === cap);
    const blue = bluePlayers.find((player) => Number(player.cap_no) === cap);
    if (white) sc(ws, r, 1, `${white.first_name ?? ''} ${white.last_name ?? ''}`.trim(), sData);
    if (blue) sc(ws, r, 21, `${blue.first_name ?? ''} ${blue.last_name ?? ''}`.trim(), sData);
  }

  // ── Per-player stats helpers ──────────────────────────────────────────────────
  const playerLogs = (capNo: number | null, team: 'White' | 'Blue') => {
  if (capNo === null || capNo === undefined) return [];
  return logs.filter(l =>
    l.team?.toLowerCase() === team.toLowerCase() &&
    l.player !== null &&
    l.player !== undefined &&
    String(l.player) === String(capNo)
  );
};

  const quarterGoalCount = (
  capNo: number | null,
  team: 'White' | 'Blue',
  q: number
) =>
  playerLogs(capNo, team).filter(
    l =>
      l.quarter === q &&
      ['G', 'EG', 'PG'].includes(l.type)
  ).length;


  const exclusionList = (capNo: number | null, team: 'White' | 'Blue') =>
    playerLogs(capNo, team).filter(l => l.type === 'E');

  // ── Rows 20–33: White stats ───────────────────────────────────────────────────
  // Major Fouls → C/D/E (c:2/3/4)  Goals by Qtr → F/G/H/I (c:5/6/7/8)
  // Total → J (c:9)  Total Penalty Goals → K (c:10)
  let whiteTotalSum = 0;
  for (let cap = 1; cap <= 14; cap++) {
    const r = 18 + cap;
    exclusionList(cap, 'White').slice(0, 3).forEach((_, ei) => {
      sc(ws, r, 2 + ei, 'X', sDataCtr);
    });
    let qTotal = 0;
    for (let q = 1; q <= 4; q++) {
      const cnt = quarterGoalCount(cap, 'White', q);
      if (cnt > 0) sc(ws, r, 4 + q, cnt, sDataCtr); // q=1→c:5=F, etc.
      qTotal += cnt;
    }
    if (qTotal > 0) sc(ws, r, 9, qTotal, sDataCtr); // Col J
    whiteTotalSum += qTotal;
  }
    

  // ── Rows 20–33: Blue stats ────────────────────────────────────────────────────
  // Major Fouls → X/Y/Z (c:23/24/25)  Goals by Qtr → AA/AB/AC/AD (c:26/27/28/29)
  // Total → AE (c:30)  Total Penalty Goals → AF (c:31)
  let blueTotalSum = 0;
  
  for (let cap = 1; cap <= 14; cap++) {
    const r = 18 + cap;
    exclusionList(cap, 'Blue').slice(0, 3).forEach((_, ei) => {
      sc(ws, r, 22 + ei, 'X', sDataCtr);
    });
    let qTotal = 0;
    for (let q = 1; q <= 4; q++) {
      const cnt = quarterGoalCount(cap, 'Blue', q);
      if (cnt > 0) sc(ws, r, 24 + q, cnt, sDataCtr); // q=1→c:26=AA, etc.
      qTotal += cnt;
    }
    if (qTotal > 0) sc(ws, r, 29, qTotal, sDataCtr); // AD
    blueTotalSum += qTotal;
    
  }
  // ── Row 34: Totals label ──────────────────────────────────────────────────────
  s(ws, 'A34', 'TOTAL', sTotalLabel);
  s(ws, 'U34', 'TOTAL', sTotalLabel);

  // Row 34: vertical sums for Total (J/AE) and Total Penalty Goals (K/AF) columns only
  s(ws, 'J34',  whiteTotalSum,        sTotalData);
  s(ws, 'AD34', blueTotalSum,         sTotalData);
  

  // ── Logs block: L–P (cols 11–15) then Q–U (cols 16–20), rows 4–34 ───────────
  const LOG_START = 4;
  const SLOTS = 31; // rows 4–34
  const scoresheetLogs = logs;

  scoresheetLogs.forEach((log, idx) => {
    if (idx >= SLOTS * 2) return;
    const block    = Math.floor(idx / SLOTS);
    const r        = LOG_START - 1 + (idx % SLOTS); // SheetJS 0-indexed row
    const startCol = block === 0 ? 10 : 15;          // L=c:11, Q=c:16

    sc(ws, r, startCol,     log.time,   sDataCtr);
    sc(ws, r, startCol + 1, log.player ?? '', sDataCtr);
    sc(ws, r, startCol + 2, log.team,   sDataCtr);
    sc(ws, r, startCol + 3, log.type,   sData);
    sc(ws, r, startCol + 4, log.score,  sDataCtr);
  });

  // ── Row 36: Section headers ───────────────────────────────────────────────────
  s(ws, 'B36',  'RESULT',        sSecHdr); merge(ws, 'B36:G36');
  s(ws, 'I36',  'TIME OUT',      sSecHdr); merge(ws, 'I36:J36');
  s(ws, 'O36',  'ABBREVIATIONS', sSecHdr); merge(ws, 'O36:T36');
  s(ws, 'X36',  'TIME OUT',      sSecHdr); merge(ws, 'X36:Y36');
  // s(ws, 'AB36', 'CONFIRMATION',  sSecHdr); merge(ws, 'AB36:AF36');

  // ── Row 37: Sub-headers (r:36 = row 37) ──────────────────────────────────────
  s(ws, 'B37', 'TEAM', sColHdr);
  [1, 2, 3, 4].forEach((n, i) => sc(ws, 36, 2  + i, n, sColHdr)); // C37–F37
  s(ws, 'G37', 'Total', sColHdr);
  [1, 2 ].forEach((n, i) => sc(ws, 36, 8  + i, n, sColHdr)); // I37–L37
  s(ws, 'O37', 'G - Goal           P - Penalty           E - Exclusion Foul           S - Suspension', sSmall);
  merge(ws, 'O37:T37');
  [1, 2].forEach((n, i) => sc(ws, 36, 23 + i, n, sColHdr)); // X37–AA37
  // s(ws, 'AB37', 'Referee : _____________________', sData);
  // merge(ws, 'AB37:AF37');

  // ── Rows 38–39: Quarter score summary ────────────────────────────────────────
  const wq = quarterScores?.white ?? [0, 0, 0, 0];
  const bq = quarterScores?.blue  ?? [0, 0, 0, 0];
  const whitePenaltyGoals = logs.filter(
  l => l.team === "White" &&
       l.type === "PG" &&
       l.quarter === 5
).length;

const bluePenaltyGoals = logs.filter(
  l => l.team === "Blue" &&
       l.type === "PG" &&
       l.quarter === 5
).length;

const wTotal = wq.reduce((a, b) => a + b, 0) + whitePenaltyGoals;
const bTotal = bq.reduce((a, b) => a + b, 0) + bluePenaltyGoals;

  s(ws, 'B38', whiteTeamName || 'White', sData);
  s(ws, 'C38', wq[0], sDataCtr); s(ws, 'D38', wq[1], sDataCtr);
  s(ws, 'E38', wq[2], sDataCtr); s(ws, 'F38', wq[3], sDataCtr);
  s(ws, 'G38', wTotal, sDataCtr);
  s(ws, 'B39', blueTeamName || 'Blue', sData);
  s(ws, 'C39', bq[0], sDataCtr); s(ws, 'D39', bq[1], sDataCtr);
  s(ws, 'E39', bq[2], sDataCtr); s(ws, 'F39', bq[3], sDataCtr);
  s(ws, 'G39', bTotal, sDataCtr);

  s(ws, 'O38', 'TO - Time Out           PG - Penalty Goal           EG - Extra Man Goal', sSmall);
  merge(ws, 'O38:T38');

  const whiteTimeouts = logs.filter(
    l => l.team === 'White' && l.type === 'TO'
  );

  const blueTimeouts = logs.filter(
    l => l.team === 'Blue' && l.type === 'TO'
  );

  const formatQuarter = (quarter: number) => `Q${quarter}`;

  // White timeout 1
  if (whiteTimeouts[0]) {
    s(ws, 'I38', formatQuarter(whiteTimeouts[0].quarter), sDataCtr);
    s(ws, 'I39', whiteTimeouts[0].time, sDataCtr);
  }

  // White timeout 2
  if (whiteTimeouts[1]) {
    s(ws, 'J38', formatQuarter(whiteTimeouts[1].quarter), sDataCtr);
    s(ws, 'J39', whiteTimeouts[1].time, sDataCtr);
  }

  // Blue timeout 1
  if (blueTimeouts[0]) {
    s(ws, 'X38', formatQuarter(blueTimeouts[0].quarter), sDataCtr);
    s(ws, 'X39', blueTimeouts[0].time, sDataCtr);
  }

  // Blue timeout 2
  if (blueTimeouts[1]) {
    s(ws, 'Y38', formatQuarter(blueTimeouts[1].quarter), sDataCtr);
    s(ws, 'Y39', blueTimeouts[1].time, sDataCtr);
  }

 
  XLSX.utils.book_append_sheet(wb, ws, 'Official Match Record Sheet');

  // ── Sheet 2: Raw Match Logs ────────────────────────────────────────────────
  if (rawLogs && rawLogs.length > 0) {
    // 1. Transform rawLogs to map and include only the required columns
    const mappedLogs = rawLogs.map((log) => ({
      'Quarter No': log.quarter_no ?? log.quarter ?? '',
      'Time': log.time ?? '',
      'Player': log.player ?? '',
      'Team': log.team ?? '',
      'Type': log.type ?? '',
      'Score': log.score ?? '',
    }));

    const wsRawLogs: any = {};
    const headers = ['Quarter No', 'Time', 'Player', 'Team', 'Type', 'Score'];

    // 2. Set Header Title Row (Row 1)
    s(wsRawLogs, 'A1', 'All Match Logs', sTitle);
    merge(wsRawLogs, 'A1:F1');

    // 3. Set Table Column Headers (Row 2)
    headers.forEach((headerName, colIdx) => {
      sc(wsRawLogs, 1, colIdx, headerName, sRawHdr); // Row 2 -> r: 1
    });

    // 4. Fill Table Data Rows with borders and alignment (Row 3 onwards)
    mappedLogs.forEach((row, rowIdx) => {
      const r = rowIdx + 2; // Row 3 -> r: 2
      sc(wsRawLogs, r, 0, row['Quarter No'], sDataCtr);
      sc(wsRawLogs, r, 1, row['Time'], sDataCtr);
      sc(wsRawLogs, r, 2, row['Player'], sDataCtr);
      sc(wsRawLogs, r, 3, row['Team'], sDataCtr);
      sc(wsRawLogs, r, 4, row['Type'], sData);
      sc(wsRawLogs, r, 5, row['Score'], sDataCtr);
    });

    // 5. Define range boundaries for SheetJS
    const totalRows = mappedLogs.length + 2;
    wsRawLogs['!ref'] = `A1:F${totalRows}`;

    // 6. Set column widths and row heights
    wsRawLogs['!cols'] = [
      { wch: 12 }, // Quarter No
      { wch: 10 }, // Time
      { wch: 15 }, // Player
      { wch: 12 }, // Team
      { wch: 20 }, // Type
      { wch: 10 }, // Score
    ];

    const rowHeights = [{ hpt: 30 }, { hpt: 20 }];
    for (let i = 0; i < mappedLogs.length; i++) {
      rowHeights.push({ hpt: 16 });
    }
    wsRawLogs['!rows'] = rowHeights;

    XLSX.utils.book_append_sheet(wb, wsRawLogs, 'All Match Logs');
  } else {
    const wsEmpty = XLSX.utils.aoa_to_sheet([['No raw log entries found.']]);
    XLSX.utils.book_append_sheet(wb, wsEmpty, 'All Match Logs');
  }

  return wb;
}

// ─── Cross-platform save ──────────────────────────────────────────────────────

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export async function saveWorkbook(wb: any, filename: string): Promise<void> {
  if (Platform.OS === 'web') {
    XLSX.writeFile(wb, filename);
    return;
  }

  // Generate binary output as base64 string
  const base64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' }) as string;
  const dir = FileSystem.documentDirectory ?? FileSystem.cacheDirectory ?? '';
  const fileUri = dir + filename;


  await FileSystem.writeAsStringAsync(fileUri, base64, {
    encoding: 'base64' as any,
  });

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(fileUri, {
      mimeType: XLSX_MIME,
      dialogTitle: 'Share Match Scoresheet',
      UTI: 'com.microsoft.excel.xlsx',
    });
  } else {
    Alert.alert('Export Successful', 'File saved to your documents folder.');
  }
}
