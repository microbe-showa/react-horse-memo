import { type RaceEntryHorseInfoResponse } from "../types/race";

const gradeOrder = {
  S: 1,
  A: 2,
  B: 3,
  C: 4,
};

const frameColorLabel: Record<string, string> = {
  white: "⬜",
  black: "⬛",
  red: "🟥",
  blue: "🟦",
  yellow: "🟨",
  green: "🟩",
  orange: "🟧",
  pink: "🩷",
};

const escapeHtml = (value: string | null | undefined) => {
  return (value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
};

const getGradeSortNo = (grade: string | null | undefined) => {
  if (!grade) return 99;
  return gradeOrder[grade as keyof typeof gradeOrder] ?? 99;
};

const getFrameColor = (frameColor: string | null | undefined) => {
  if (!frameColor) return "";
  return frameColorLabel[frameColor] ?? "";
};

export const createRaceEntryMailSubject = (
  raceName: string,
  entryCount: number,
) => {
  return `${raceName} 出走馬 ${entryCount}頭`;
};

export const createRaceEntryMailHtml = (
  raceName: string,
  entries: RaceEntryHorseInfoResponse[],
) => {
  const sortedEntries = [...entries].sort((a, b) => {
    const gradeDiff = getGradeSortNo(a.grade) - getGradeSortNo(b.grade);

    if (gradeDiff !== 0) return gradeDiff;

    return (a.horseNo ?? 99) - (b.horseNo ?? 99);
  });

  const summaryRows = sortedEntries
    .map((entry) => {
      const frameColor = getFrameColor(entry.frameColor);

      return `
        <tr>
          <td>${escapeHtml(entry.grade ?? "-")}</td>
          <td><strong>${escapeHtml(entry.horseName)}</strong></td>
          <td>${frameColor} ${entry.frameNo ?? "-"}</td>
          <td>${entry.horseNo ?? "-"}</td>
          <td>${escapeHtml(entry.raceComment ?? "-")}</td>
        </tr>
      `;
    })
    .join("");

  const detailRows = sortedEntries
    .map((entry) => {
      const frameColor = getFrameColor(entry.frameColor);

      return `
        <h3>${escapeHtml(entry.grade ?? "-")}評価：${escapeHtml(entry.horseName)}</h3>

        <table>
          <tr>
            <th>枠番</th>
            <td>${frameColor} ${entry.frameNo ?? "-"}枠 ${entry.horseNo ?? "-"}番</td>
          </tr>
          <tr>
            <th>性齢</th>
            <td>${escapeHtml(entry.sex ?? "-")}</td>
          </tr>
          <tr>
            <th>レースコメント</th>
            <td>${escapeHtml(entry.raceComment ?? "-")}</td>
          </tr>
          <tr>
            <th>馬メモ</th>
            <td>${escapeHtml(entry.horseMemo ?? "-").replaceAll("\n", "<br />")}</td>
          </tr>
        </table>
      `;
    })
    .join("");

  return `
    <!doctype html>
    <html>
      <body>
        <h1>${escapeHtml(raceName)} 出走馬 ${entries.length}頭</h1>

        <h2>評価一覧</h2>

        <table>
          <thead>
            <tr>
              <th>評価</th>
              <th>馬名</th>
              <th>枠</th>
              <th>番</th>
              <th>コメント</th>
            </tr>
          </thead>
          <tbody>
            ${summaryRows}
          </tbody>
        </table>

        <hr />

        <h2>詳細</h2>

        ${detailRows}
      </body>
    </html>
  `;
};