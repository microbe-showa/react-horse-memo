import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    importRaceHtmlFile,
    type ImportedRace,
} from "../../utils/raceImportUtils";
import { fetchHorsesByNames } from "../../api/raceApi";
import type { HorseBulkSearchResponse } from "../../types/race";
import {
    getMailTargetHorses,
    createRaceDisplayName,
    createRaceImportMailSubject,
    createRaceImportMailHtml,
} from "../../mailTemplates/raceImportMailTemplate";
import "./RaceImportPage.scss";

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

export function RaceImportPage() {
    const navigate = useNavigate();

    const [race, setRace] =
        useState<ImportedRace | null>(null);

    const [registeredHorses, setRegisteredHorses] =
        useState<HorseBulkSearchResponse[]>([]);

    const [error, setError] = useState("");
    const [fileName, setFileName] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSending, setIsSending] = useState(false);

    // メール送信対象馬
    const mailTargetHorses = race
        ? getMailTargetHorses(race, registeredHorses)
        : [];

    // DB登録済み頭数
    const registeredCount = race
        ? race.horses.filter((horse) =>
            registeredHorses.some(
                (item) =>
                    item.horseName === horse.horseName
            )
        ).length
        : 0;

    // DB未登録頭数
    const unregisteredCount = race
        ? race.horses.length - registeredCount
        : 0;

    useEffect(() => {
        document.title = "出走馬取込";
    }, []);

    /**
     * HTMLファイル取込
     */
    const handleFileChange = async (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];

        if (!file) {
            return;
        }

        setError("");
        setRace(null);
        setRegisteredHorses([]);
        setFileName(file.name);
        setIsLoading(true);

        try {
            // HTML解析
            const result = await importRaceHtmlFile(file);

            // 馬名一覧取得
            const horseNames = result.horses.map(
                (horse) => horse.horseName
            );

            // DB登録済み競走馬の一括取得
            const registered =
                await fetchHorsesByNames(horseNames);

            setRegisteredHorses(registered);
            setRace(result);

            console.log("HTML解析結果", result);
            console.log("DB検索結果", registered);

        } catch (e) {
            console.error(e);

            setError(
                "出馬表または競走馬情報の取得に失敗しました。"
            );

        } finally {
            setIsLoading(false);
        }
    };

    /**
     * メール送信処理
     */
    const handleSendMail = async () => {
        if (
            !race ||
            mailTargetHorses.length === 0 ||
            isLoading ||
            isSending
        ) {
            return;
        }

        setError("");
        setIsSending(true);

        try {
            // メール件名生成
            const subject =
                createRaceImportMailSubject(race);

            // メール本文生成
            const html =
                createRaceImportMailHtml(
                    race,
                    registeredHorses
                );

            // メール送信API呼び出し
            const response = await fetch(
                "http://localhost:3000/api/send-race-entry-mail",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        subject,
                        html,
                    }),
                }
            );

            if (!response.ok) {
                throw new Error(
                    "メール送信に失敗しました。"
                );
            }

            alert("メールを送信しました。");

        } catch (e) {
            console.error(e);

            setError(
                "メール送信に失敗しました。"
            );

        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="race-import-page">

            {/* ヘッダー */}
            <div className="race-import-page__header">
                <h1>出馬表取込</h1>

                <div className="race-import-page__actions">
                    <button
                        onClick={handleSendMail}
                        disabled={
                            !race ||
                            mailTargetHorses.length === 0 ||
                            isLoading ||
                            isSending
                        }
                    >
                        {isSending
                            ? "送信中..."
                            : "メール送信"}
                    </button>

                    <button
                        onClick={() => navigate("/races")}
                    >
                        レース一覧
                    </button>
                    <button
                        onClick={() => navigate("/")}
                    >
                        競走馬検索
                    </button>
                </div>
            </div>

            {/* HTMLファイル選択 */}
            <div className="race-import-page__upload">
                <label>出馬表HTMLファイル</label>

                <input
                    type="file"
                    accept=".html,.htm"
                    onChange={handleFileChange}
                    disabled={isLoading || isSending}
                />

                {fileName && <p>{fileName}</p>}
            </div>

            {/* 読み込み中 */}
            {isLoading && (
                <p className="race-import-page__loading">
                    出走馬情報を取得しています...
                </p>
            )}

            {/* エラーメッセージ */}
            {error && (
                <p className="race-import-page__error">
                    {error}
                </p>
            )}

            {/* レース情報 */}
            {race && (
                <>
                    <h2>
                        {createRaceDisplayName(race)}
                        （{race.horses.length}頭）
                    </h2>

                    <p className="race-import-page__frame-status">
                        {race.isFrameConfirmed
                            ? "枠順確定済み"
                            : "枠順未確定"}
                    </p>

                    {/* DB登録状況 */}
                    <p className="race-import-page__summary">
                        DB登録済み：{registeredCount}頭
                        ／
                        DB未登録：{unregisteredCount}頭
                    </p>

                    {/* メール送信対象頭数 */}
                    <p className="race-import-page__mail-summary">
                        メール送信対象：
                        {mailTargetHorses.length}頭
                    </p>

                    {/* 出走馬一覧 */}
                    <table className="race-import-page__table">
                        <thead>
                            <tr>
                                <th>枠番</th>
                                <th>馬番</th>
                                <th>馬名</th>
                                <th>馬メモ</th>
                            </tr>
                        </thead>

                        <tbody>
                            {race.horses.map((horse, index) => {

                                // DB登録済み競走馬との突合
                                const registered =
                                    registeredHorses.find(
                                        (item) =>
                                            item.horseName ===
                                            horse.horseName
                                    );

                                return (
                                    <tr key={index}>

                                        {/* 枠番 */}
                                        <td>
                                            <span
                                                className="race-import-page__frame"
                                                style={{
                                                    backgroundColor:
                                                        horse.frameNumber !== null
                                                            ? frameColorMap[
                                                                horse.frameNumber
                                                            ]
                                                            : "transparent",
                                                    color:
                                                        horse.frameNumber === 2
                                                            ? "#ffffff"
                                                            : "#000000",
                                                }}
                                            >
                                                {horse.frameNumber ?? "-"}
                                            </span>
                                        </td>

                                        {/* 馬番 */}
                                        <td>
                                            {horse.horseNumber ?? "-"}
                                        </td>

                                        {/* 馬名 */}
                                        <td
                                            className={
                                                registered
                                                    ? "race-import-page__horse-name--registered"
                                                    : "race-import-page__horse-name--unregistered"
                                            }
                                        >
                                            {horse.horseName}
                                        </td>

                                        {/* 馬メモ */}
                                        <td className="race-import-page__horse-memo">
                                            {registered ? (
                                                registered.horseMemo?.trim()
                                                || "－"
                                            ) : (
                                                <span className="race-import-page__unregistered">
                                                    DB未登録
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </>
            )}
        </div>
    );
}