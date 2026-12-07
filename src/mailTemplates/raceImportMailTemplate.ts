import type { ImportedRace } from "../utils/raceImportUtils";
import type { HorseBulkSearchResponse } from "../types/race";

const frameColorMap: Record<number, string> = {
    1: "#ffffff",
    2: "#000000",
    3: "#ff4d4f",
    4: "#1677ff",
    5: "#fadb14",
    6: "#52c41a",
    7: "#fa8c16",
    8: "#eb2f96",
};

/**
 * HTML特殊文字のエスケープ
 */
const escapeHtml = (value: string): string => {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
};

/**
 * メール送信対象馬の取得
 */
export const getMailTargetHorses = (
    race: ImportedRace,
    registeredHorses: HorseBulkSearchResponse[]
) => {
    return race.horses.flatMap((horse) => {
        const registered = registeredHorses.find(
            (item) => item.horseName === horse.horseName
        );

        const memo = registered?.horseMemo?.trim();

        if (!memo) {
            return [];
        }

        return [{
            ...horse,
            horseMemo: memo,
        }];
    });
};

/**
 * レース表示名の生成
 */
export const createRaceDisplayName = (
    race: ImportedRace
): string => {
    const raceLocation =
        race.raceCourse && race.raceNumber !== null
            ? `${race.raceCourse}${race.raceNumber}R`
            : "開催地・R番号不明";

    return `${raceLocation} ${race.raceName}`;
};

/**
 * メール件名の生成
 */
export const createRaceImportMailSubject = (
    race: ImportedRace
): string => {
    return `${createRaceDisplayName(race)} 出走馬メモ`;
};

/**
 * メール本文の生成
 */
export const createRaceImportMailHtml = (
    race: ImportedRace,
    registeredHorses: HorseBulkSearchResponse[]
): string => {

    const horses = getMailTargetHorses(
        race,
        registeredHorses
    );

    const horseHtml = horses.map((horse) => {
        const frameColor =
            horse.frameNumber !== null
                ? frameColorMap[horse.frameNumber]
                : "transparent";

        const textColor =
            horse.frameNumber === 2
                ? "#ffffff"
                : "#000000";

        const frameHtml =
            horse.frameNumber !== null
                ? `
                    <span style="
                        display:inline-block;
                        width:24px;
                        height:24px;
                        line-height:24px;
                        text-align:center;
                        background-color:${frameColor};
                        color:${textColor};
                        border:1px solid #cccccc;
                        border-radius:3px;
                    ">
                        ${horse.frameNumber}
                    </span>
                `
                : "";

        const horseNumber =
            horse.horseNumber !== null
                ? `${horse.horseNumber}番`
                : "";

        return `
            <div style="
                padding:12px 0;
                border-bottom:1px solid #dddddd;
            ">
                <div style="
                    font-size:16px;
                    font-weight:bold;
                ">
                    ${frameHtml}
                    ${horseNumber}
                    ${escapeHtml(horse.horseName)}
                </div>

                <div style="
                    margin-top:8px;
                    font-size:14px;
                    line-height:1.6;
                ">
                    ${escapeHtml(horse.horseMemo)
                        .replace(/\r\n|\r|\n/g, "<br>")}
                </div>
            </div>
        `;
    }).join("");

    return `
        <div style="
            font-family:sans-serif;
            color:#333333;
        ">
            <h2>
                ${escapeHtml(createRaceDisplayName(race))}
            </h2>

            <p>
                出走馬：${race.horses.length}頭<br>
                メモ登録馬：${horses.length}頭<br>
                ${race.isFrameConfirmed
                    ? "枠順確定済み"
                    : "枠順未確定"}
            </p>

            ${horseHtml}
        </div>
    `;
};
