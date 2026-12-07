export interface ImportedHorse {
    frameNumber: number | null;
    horseNumber: number | null;
    horseName: string;
}

export interface ImportedRace {
    raceName: string;
    raceCourse: string;
    raceNumber: number | null;
    horses: ImportedHorse[];
    isFrameConfirmed: boolean;
}

/**
 * アップロードされたHTMLを解析する
 */
const parseHtml = (html: string): DocumentFragment => {
    const template = document.createElement("template");
    template.innerHTML = html;
    return template.content;
};

/**
 * Chromeのソース表示形式を通常のHTMLに変換する
 */
const normalizeHtml = (html: string): string => {
    const doc = parseHtml(html);

    const lines = doc.querySelectorAll("td.line-content");

    if (lines.length === 0) {
        return html;
    }

    return Array.from(lines)
        .map((line) => line.textContent ?? "")
        .join("\n");
};

/**
 * 枠番・馬番を数値に変換する
 */
const parseNumber = (
    value: string | null | undefined,
    max: number
): number | null => {
    const text = value?.trim() ?? "";

    if (!/^\d+$/.test(text)) {
        return null;
    }

    const number = Number(text);

    return number >= 1 && number <= max
        ? number
        : null;
};

/**
 * netkeibaの出馬表HTMLを解析する
 */
export const parseRaceHtml = (
    html: string
): ImportedRace => {

    // HTMLの正規化
    const normalizedHtml = normalizeHtml(html);
    const doc = parseHtml(normalizedHtml);

    // レース名取得
    const raceName =
        doc.querySelector(".RaceName")
            ?.textContent?.trim() ?? "";

    // 開催地・レース番号取得
    const description =
        doc.querySelector('meta[name="description"]')
            ?.getAttribute("content") ?? "";

    const raceInfo = description.match(
        /(札幌|函館|福島|新潟|東京|中山|中京|京都|阪神|小倉)\s*(1[0-2]|[1-9])R/
    );

    const raceCourse = raceInfo?.[1] ?? "";

    const raceNumber = raceInfo
        ? Number(raceInfo[2])
        : null;

    // 出走馬一覧取得
    const rows = Array.from(
        doc.querySelectorAll("tr.HorseList")
    ).filter((row) =>
        row.querySelector('td[class^="Waku"]') &&
        row.querySelector('td[class^="Umaban"]')
    );

    const horses: ImportedHorse[] = [];

    rows.forEach((row) => {

        // 枠番取得
        const frameNumber = parseNumber(
            row.querySelector('td[class^="Waku"]')
                ?.textContent,
            8
        );

        // 馬番取得
        const horseNumber = parseNumber(
            row.querySelector('td[class^="Umaban"]')
                ?.textContent,
            18
        );

        // 馬名取得
        const horseName =
            row.querySelector(".HorseName a")
                ?.textContent?.trim() ?? "";

        if (!horseName) {
            return;
        }

        horses.push({
            frameNumber,
            horseNumber,
            horseName,
        });
    });

    // 取得結果チェック
    if (!raceName || horses.length === 0) {
        throw new Error(
            "出走馬情報を取得できませんでした。"
        );
    }

    // 枠順確定判定
    const isFrameConfirmed = horses.every(
        (horse) =>
            horse.frameNumber !== null &&
            horse.horseNumber !== null
    );

    // 枠順確定済みの場合は馬番順に並べ替える
    if (isFrameConfirmed) {
        horses.sort(
            (a, b) =>
                (a.horseNumber ?? 0) -
                (b.horseNumber ?? 0)
        );
    }

    // 解析結果確認
    console.log("レース名:", raceName);
    console.log("開催地:", raceCourse);
    console.log("レース番号:", raceNumber);
    console.log("出走頭数:", horses.length);
    console.log("枠順確定:", isFrameConfirmed);

    return {
        raceName,
        raceCourse,
        raceNumber,
        horses,
        isFrameConfirmed,
    };
};

/**
 * HTMLファイルを読み込む
 */
export const importRaceHtmlFile = async (
    file: File
): Promise<ImportedRace> => {
    const html = await file.text();

    return parseRaceHtml(html);
};
