import type { PlayerEntry, ScoresheetJsonPayload } from './excelUtils';

function playerName(player?: PlayerEntry) {
  if (!player) return '';
  return `${player.first_name ?? ''} ${player.last_name ?? ''}`.trim()
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function generateScoresheetHtml(payload: ScoresheetJsonPayload | any): string {
  const meta = payload?.meta || {};
  const rosters = payload?.rosters || { whitePlayers: [], bluePlayers: [] };
  const formattedLogs = payload?.formattedLogs || [];
  const officials = meta?.matchOfficials || {};

  const whitePlayers: PlayerEntry[] = rosters.whitePlayers || [];
  const bluePlayers: PlayerEntry[] = rosters.bluePlayers || [];

  const getLogs = (capNo: number | null, team: 'White' | 'Blue') =>
    formattedLogs.filter(
      (l: any) =>
        l.team?.toLowerCase() === team.toLowerCase() &&
        l.player !== null &&
        l.player !== undefined &&
        String(l.player) === String(capNo)
    );

  const getQtrGoals = (capNo: number | null, team: 'White' | 'Blue', q: number) =>
    getLogs(capNo, team).filter((l: any) => l.quarter === q && ['G', 'EG', 'PG'].includes(l.type)).length;

  const getExclusions = (capNo: number | null, team: 'White' | 'Blue') =>
    getLogs(capNo, team).filter((l: any) => l.type === 'E');

  let whiteRowsHtml = '';
  let blueRowsHtml = '';
  let whiteTotalSum = 0;
  let blueTotalSum = 0;

  for (let cap = 1; cap <= 14; cap++) {
    const wPlayer = whitePlayers.find((player) => Number(player.cap_no) === cap);
    const bPlayer = bluePlayers.find((player) => Number(player.cap_no) === cap);

    const wExcl = getExclusions(cap, 'White');
    let wRowTotal = 0;
    const wQtrs = [1, 2, 3, 4].map(q => {
      const cnt = getQtrGoals(cap, 'White', q);
      wRowTotal += cnt;
      return cnt > 0 ? cnt : '';
    });
    whiteTotalSum += wRowTotal;

    whiteRowsHtml += `
      <tr>
        <td class="ctr font-bold">${cap}</td>
        <td class="left ellipsis">${playerName(wPlayer)}</td>
        <td class="ctr font-bold">${wExcl[0] ? 'X' : ''}</td>
        <td class="ctr font-bold">${wExcl[1] ? 'X' : ''}</td>
        <td class="ctr font-bold">${wExcl[2] ? 'X' : ''}</td>
        <td class="ctr">${wQtrs[0]}</td>
        <td class="ctr">${wQtrs[1]}</td>
        <td class="ctr">${wQtrs[2]}</td>
        <td class="ctr">${wQtrs[3]}</td>
        <td class="ctr font-bold">${wRowTotal > 0 ? wRowTotal : ''}</td>
      </tr>`;

    const bExcl = getExclusions(cap, 'Blue');
    let bRowTotal = 0;
    const bQtrs = [1, 2, 3, 4].map(q => {
      const cnt = getQtrGoals(cap, 'Blue', q);
      bRowTotal += cnt;
      return cnt > 0 ? cnt : '';
    });
    blueTotalSum += bRowTotal;

    blueRowsHtml += `
      <tr>
        <td class="ctr font-bold">${cap}</td>
        <td class="left ellipsis">${playerName(bPlayer)}</td>
        <td class="ctr font-bold">${bExcl[0] ? 'X' : ''}</td>
        <td class="ctr font-bold">${bExcl[1] ? 'X' : ''}</td>
        <td class="ctr font-bold">${bExcl[2] ? 'X' : ''}</td>
        <td class="ctr">${bQtrs[0]}</td>
        <td class="ctr">${bQtrs[1]}</td>
        <td class="ctr">${bQtrs[2]}</td>
        <td class="ctr">${bQtrs[3]}</td>
        <td class="ctr font-bold">${bRowTotal > 0 ? bRowTotal : ''}</td>
      </tr>`;
  }

  let logRowsHtml = '';
  const SLOTS = 28;
  for (let i = 0; i < SLOTS; i++) {
    const l1 = formattedLogs[i] || {};
    const l2 = formattedLogs[i + SLOTS] || {};

    logRowsHtml += `
      <tr>
        <td class="ctr">${l1.time || ''}</td>
        <td class="ctr font-bold">${l1.player ?? ''}</td>
        <td class="ctr">${l1.team || ''}</td>
        <td class="left ellipsis">${l1.type || ''}</td>
        <td class="ctr font-bold">${l1.score || ''}</td>
        <td class="ctr">${l2.time || ''}</td>
        <td class="ctr font-bold">${l2.player ?? ''}</td>
        <td class="ctr">${l2.team || ''}</td>
        <td class="left ellipsis">${l2.type || ''}</td>
        <td class="ctr font-bold">${l2.score || ''}</td>
      </tr>`;
  }

  const wq = meta?.quarterScores?.white || [0, 0, 0, 0];
  const bq = meta?.quarterScores?.blue || [0, 0, 0, 0];
  const whitePenaltyGoals = formattedLogs.filter((l: any) => l.team === 'White' && l.type === 'PG' && l.quarter === 5).length;
  const bluePenaltyGoals = formattedLogs.filter((l: any) => l.team === 'Blue' && l.type === 'PG' && l.quarter === 5).length;

  const wTotalResult = wq.reduce((a: number, b: number) => a + b, 0) + whitePenaltyGoals;
  const bTotalResult = bq.reduce((a: number, b: number) => a + b, 0) + bluePenaltyGoals;

  const whiteTimeouts = formattedLogs.filter((l: any) => l.team === 'White' && l.type === 'TO');
  const blueTimeouts = formattedLogs.filter((l: any) => l.team === 'Blue' && l.type === 'TO');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=1024, initial-scale=1.0, user-scalable=yes" />
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body {
          width: 100%;
          height: 100vh;
          overflow-x: auto;
          overflow-y: hidden;
          font-family: Arial, sans-serif;
          font-size: 10px;
          background-color: #ffffff;
          color: #000000;
        }
        .sheet-container {
          min-width: 1024px;
          height: 100vh;
          padding: 8px;
          display: flex;
          flex-direction: column;
          border: 1px solid #000;
        }
        .title-banner {
          text-align: center;
          font-weight: bold;
          font-size: 14px;
          background-color: #BFBFBF;
          padding: 4px;
          border: 1px solid #000;
          letter-spacing: 0.5px;
          flex-shrink: 0;
        }
        .main-layout {
          display: flex;
          flex: 1;
          gap: 6px;
          margin-top: 6px;
          min-height: 0;
        }
        .left-col, .right-col {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .center-col {
          flex: 1.25;
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .meta-info-box {
          font-weight: bold;
          font-size: 10px;
          line-height: 1.6;
          padding: 8px;
          border: 1px solid #000;
          flex:1;
          margin-bottom: 2px;
          display: flex;
  flex-direction: column;
  justify-content: flex-end;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
        }
        th, td {
          border: 1px solid #000;
          padding: 1px 2px;
          font-size: 8.5px;
          height: 18px;
          white-space: nowrap;
          overflow: hidden;
        }
        .ellipsis {
          text-overflow: ellipsis;
        }
        .hdr {
          background-color: #D9D9D9;
          font-weight: bold;
          text-align: center;
        }
        .font-bold { font-weight: bold; }
        .ctr { text-align: center; }
        .left { text-align: left; }
        
        .bottom-layout {
          display: flex;
          gap: 6px;
          margin-top: 6px;
          flex-shrink: 0;
          align-items: stretch;
        }
        .bottom-card {
          display: flex;
          flex-direction: column;
        }
        .abbrev-box {
          border: 1px solid #000;
          border-top: 1px solid #000;
          padding: 6px;
          font-size: 11px;
          font-weight: bold;
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          text-align: center;
          line-height: 1.5;
        }
      </style>
    </head>
    <body>
      <div class="sheet-container">
        
        <!-- MAIN 3-COLUMN LAYOUT -->
        <div class="main-layout" style="display: flex; align-items: stretch;">
          
          <!-- LEFT: WHITE TEAM & MATCH META -->
          <div class="left-col" style="display: flex; flex-direction: column;">
            <div class="meta-info-box">
              <div>VENUE : ${meta.venue || ''}</div>
              <div>MATCH DATE : ${meta.matchDate || ''}</div>
              <div>MATCH NO. : ${meta.matchNo || ''}</div>
              <div>GENDER : ${meta.gender || ''}</div>
              <br/>
              <div>TEAM NAME: ${meta.whiteTeamName || ''}</div>
              <div>CAP COLOUR : WHITE</div>
              <div>COACH NAME: ${meta.whiteCoach || ''}</div>
            </div>

            <table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
              <colgroup>
                <col style="width: 8%;" />
                <col style="width: 37%;" />
                <col style="width: 7%;" />
                <col style="width: 7%;" />
                <col style="width: 7%;" />
                <col style="width: 8%;" />
                <col style="width: 8%;" />
                <col style="width: 8%;" />
                <col style="width: 8%;" />
                <col style="width: 9%;" />
              </colgroup>
              <thead>
                <tr class="hdr">
                  <th rowspan="2">No.</th>
                  <th rowspan="2">Player</th>
                  <th colspan="3">Major Fouls</th>
                  <th colspan="4">Goals by Qtr</th>
                  <th rowspan="2">Total</th>
                </tr>
                <tr class="hdr">
                  <th>1</th><th>2</th><th>3</th>
                  <th>1</th><th>2</th><th>3</th><th>4</th>
                </tr>
              </thead>
              <tbody>
                ${whiteRowsHtml}
                <tr class="hdr">
                  <td colspan="9" class="left font-bold">TOTAL</td>
                  <td class="ctr font-bold">${whiteTotalSum}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- CENTER: DUAL-COLUMN MATCH TIMELINE -->
          <div class="center-col">
            <div class="hdr" style="border: 1px solid #000; padding: 2px; font-size: 9px; flex-shrink: 0;">Match Logs</div>
            <table>
              <colgroup>
                <col style="width: 11%;" />
                <col style="width: 7%;" />
                <col style="width: 10%;" />
                <col style="width: 14%;" />
                <col style="width: 8%;" />
                <col style="width: 11%;" />
                <col style="width: 7%;" />
                <col style="width: 10%;" />
                <col style="width: 14%;" />
                <col style="width: 8%;" />
              </colgroup>
              <thead>
                <tr class="hdr">
                  <th>Time</th><th>Pl</th><th>Col</th><th>Comment</th><th>Score</th>
                  <th>Time</th><th>Pl</th><th>Col</th><th>Comment</th><th>Score</th>
                </tr>
              </thead>
              <tbody>
                ${logRowsHtml}
              </tbody>
            </table>
          </div>

          <!-- RIGHT: BLUE TEAM & OFFICIALS -->
          <div class="right-col" style="display: flex; flex-direction: column;">
            <div class="meta-info-box">
              <div>REFEREE 1 : ${officials.referee1 || ''}</div>
              <div>REFEREE 2 : ${officials.referee2 || ''}</div>
              <div>TIMEKEEPER 1 : ${officials.timekeeper1 || ''}</div>
              <div>TIMEKEEPER 2 : ${officials.timekeeper2 || ''}</div>
              <div>GOAL JUDGE 1 : ${officials.goalJudge1 || ''}</div>
              <div>GOAL JUDGE 2 : ${officials.goalJudge2 || ''}</div>
              <div>DIGITAL SCORER : ${officials.digitalScorer || ''}</div>
              <br/>
              <div>TEAM NAME: ${meta.blueTeamName || ''}</div>
              <div>CAP COLOUR : BLUE</div>
              <div>COACH NAME: ${meta.blueCoach || ''}</div>
            </div>

            <table style="width: 100%; border-collapse: collapse; table-layout: fixed;">
              <colgroup>
                <col style="width: 8%;" />
                <col style="width: 37%;" />
                <col style="width: 7%;" />
                <col style="width: 7%;" />
                <col style="width: 7%;" />
                <col style="width: 8%;" />
                <col style="width: 8%;" />
                <col style="width: 8%;" />
                <col style="width: 8%;" />
                <col style="width: 9%;" />
              </colgroup>
              <thead>
                <tr class="hdr">
                  <th rowspan="2">No.</th>
                  <th rowspan="2">Player</th>
                  <th colspan="3">Major Fouls</th>
                  <th colspan="4">Goals by Qtr</th>
                  <th rowspan="2">Total</th>
                </tr>
                <tr class="hdr">
                  <th>1</th><th>2</th><th>3</th>
                  <th>1</th><th>2</th><th>3</th><th>4</th>
                </tr>
              </thead>
              <tbody>
                ${blueRowsHtml}
                <tr class="hdr">
                  <td colspan="9" class="left font-bold">TOTAL</td>
                  <td class="ctr font-bold">${blueTotalSum}</td>
                </tr>
              </tbody>
            </table>
          </div>

        </div>

        <!-- BOTTOM SECTION -->
        <div class="bottom-layout">
          <!-- RESULT TABLE -->
          <div class="bottom-card" style="flex: 1.2;">
            <div class="hdr" style="border: 1px solid #000; border-bottom: none; padding: 2px;">RESULT</div>
            <table>
              <tr class="hdr">
                <th>TEAM</th><th>1</th><th>2</th><th>3</th><th>4</th><th>Total</th>
              </tr>
              <tr>
                <td class="left font-bold">${meta.whiteTeamName || 'White'}</td>
                <td class="ctr">${wq[0]}</td><td class="ctr">${wq[1]}</td><td class="ctr">${wq[2]}</td><td class="ctr">${wq[3]}</td>
                <td class="ctr font-bold">${wTotalResult}</td>
              </tr>
              <tr>
                <td class="left font-bold">${meta.blueTeamName || 'Blue'}</td>
                <td class="ctr">${bq[0]}</td><td class="ctr">${bq[1]}</td><td class="ctr">${bq[2]}</td><td class="ctr">${bq[3]}</td>
                <td class="ctr font-bold">${bTotalResult}</td>
              </tr>
            </table>
          </div>

          <!-- WHITE TIMEOUT -->
          <div class="bottom-card" style="flex: 0.6;">
            <div class="hdr" style="border: 1px solid #000; border-bottom: none; padding: 2px;">WHITE TIMEOUT</div>
            <table>
              <tr class="hdr"><th style="width: 50%;">1</th><th style="width: 50%;">2</th></tr>
              <tr>
                <td class="ctr font-bold">${whiteTimeouts[0] ? `Q${whiteTimeouts[0].quarter}` : ''}</td>
                <td class="ctr font-bold">${whiteTimeouts[1] ? `Q${whiteTimeouts[1].quarter}` : ''}</td>
              </tr>
              <tr>
                <td class="ctr">${whiteTimeouts[0]?.time || ''}</td>
                <td class="ctr">${whiteTimeouts[1]?.time || ''}</td>
              </tr>
            </table>
          </div>

          <!-- ABBREVIATIONS -->
          <div class="bottom-card" style="flex: 1.6;">
            <div class="hdr" style="border: 1px solid #000; border-bottom: none; padding: 2px;">ABBREVIATIONS</div>
            <div class="abbrev-box">
              <span>G - Goal &nbsp;|&nbsp; P - Penalty &nbsp;|&nbsp; E - Exclusion Foul &nbsp;|&nbsp; S - Suspension</span>
              <span>TO - Time Out &nbsp;|&nbsp; PG - Penalty Goal &nbsp;|&nbsp; EG - Extra Man Goal</span>
            </div>
          </div>

          <!-- BLUE TIMEOUT -->
          <div class="bottom-card" style="flex: 0.6;">
            <div class="hdr" style="border: 1px solid #000; border-bottom: none; padding: 2px;">BLUE TIMEOUT</div>
            <table>
              <tr class="hdr"><th style="width: 50%;">1</th><th style="width: 50%;">2</th></tr>
              <tr>
                <td class="ctr font-bold">${blueTimeouts[0] ? `Q${blueTimeouts[0].quarter}` : ''}</td>
                <td class="ctr font-bold">${blueTimeouts[1] ? `Q${blueTimeouts[1].quarter}` : ''}</td>
              </tr>
              <tr>
                <td class="ctr">${blueTimeouts[0]?.time || ''}</td>
                <td class="ctr">${blueTimeouts[1]?.time || ''}</td>
              </tr>
            </table>
          </div>

        </div>
      </div>
    </body>
    </html>
  `;
}
