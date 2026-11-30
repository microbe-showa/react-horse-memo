import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchRaceEntries, updateRaceEntryDetailApi } from "../../api/raceApi";
import { type RaceEntryHorseInfoResponse } from "../../types/race";
import {
  createRaceEntryMailHtml,
  createRaceEntryMailSubject,
} from "../../mailTemplates/raceEntryMailTemplate";
import { formatHorseSexAge } from "../../utils/horseUtils";
import "./RaceEntryListPage.scss";

const frameColorOptions = [
  { value: "", label: "-", color: "#ffffff" },
  { value: "white", label: " ", color: "#ffffff" },
  { value: "black", label: " ", color: "#000000" },
  { value: "red", label: " ", color: "#ff4d4f" },
  { value: "blue", label: " ", color: "#1677ff" },
  { value: "yellow", label: " ", color: "#fadb14" },
  { value: "green", label: " ", color: "#52c41a" },
  { value: "orange", label: " ", color: "#fa8c16" },
  { value: "pink", label: " ", color: "#eb2f96" },
];

const frameNoOptions = Array.from({ length: 8 }, (_, index) => index + 1);
const horseNoOptions = Array.from({ length: 18 }, (_, index) => index + 1);
const gradeOptions = ["S", "A", "B", "C"];
const gradeColorMap: Record<string, string> = {
  S: "#fa8c16",
  A: "#a0d911",
  B: "#1677ff",
  C: "transparent",
};

export function RaceEntryListPage() {
  const { raceId } = useParams();
  const navigate = useNavigate();

  const [entries, setEntries] = useState<RaceEntryHorseInfoResponse[]>([]);
  const [error, setError] = useState("");

  const raceName = useMemo(() => {
    return entries[0]?.raceName ?? "";
  }, [entries]);

  useEffect(() => {
    document.title = raceName ? `${raceName} 出走馬` : "出走馬一覧";
  }, [raceName]);

  useEffect(() => {
    const loadEntries = async () => {
      try {
        if (!raceId) return;

        const data = await fetchRaceEntries(Number(raceId));
        setEntries(data);
      } catch (e) {
        console.error(e);
        setError("出走馬一覧の取得に失敗しました。");
      }
    };

    void loadEntries();
  }, [raceId]);

  const updateEntryLocal = (
    targetRaceId: number,
    horseId: number,
    patch: Partial<RaceEntryHorseInfoResponse>,
  ) => {
    setEntries((prev) =>
      prev.map((entry) =>
        entry.raceId === targetRaceId && entry.horseId === horseId
          ? { ...entry, ...patch }
          : entry,
      ),
    );
  };

  const handleBlurEntry = async (entry: RaceEntryHorseInfoResponse) => {
    try {
      await updateRaceEntryDetailApi(entry.raceId, entry.horseId, {
        grade: entry.grade,
        analysisComment: entry.raceComment,
        frameNo: entry.frameNo,
        horseNo: entry.horseNo,
        frameColor: entry.frameColor,
      });
    } catch (e) {
      console.error(e);
      setError("出走馬情報の更新に失敗しました。");
    }
  };

  const handleClickHorseRow = (horseId: number) => {
    navigate(`/horses/${horseId}/edit`, {
      state: {
        returnTo: `/races/${raceId}/entries`,
      },
    });
  };

  const handleSendMail = async () => {
    try {
      const subject = createRaceEntryMailSubject(raceName, entries.length);
      const html = createRaceEntryMailHtml(raceName, entries);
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
        },
      );

      if (!response.ok) {
        throw new Error("メール送信のAPI呼び出しに失敗しました。");
      }

      alert("メールを送信しました。");
    } catch (e) {
      console.error(e);
      setError("メール送信のAPI呼び出しに失敗しました。");
    }
  };

  return (
    <div className="race-entry-list-page">
      <div className="race-entry-list-page__header">
        <h1>
          {raceName ? `${raceName} 出走馬  ${entries.length}頭` : "出走馬一覧"}
        </h1>

        <div className="race-entry-list-page__actions">
          <button type="button" onClick={handleSendMail}>
            メール送信
          </button>
          <button type="button" onClick={() => navigate("/races")}>
            レース一覧
          </button>
          <button type="button" onClick={() => navigate("/")}>
            競走馬検索
          </button>
        </div>
      </div>

      {error && <p className="race-entry-list-page__error">{error}</p>}

      <table className="race-entry-list-page__table">
        <thead>
          <tr>
            <th>色</th>
            <th>枠</th>
            <th>番</th>
            <th>馬名</th>
            <th>性 / 年</th>
            <th>評価</th>
            <th>レースコメント</th>
            <th>馬メモ</th>
          </tr>
        </thead>

        <tbody>
          {entries.map((entry) => {
            const selectedColor =
              frameColorOptions.find(
                (option) => option.value === entry.frameColor,
              )?.color ?? "#ffffff";

            return (
              <tr
                key={`${entry.raceId}-${entry.horseId}`}
                className="race-entry-list-page__row"
                onClick={() => handleClickHorseRow(entry.horseId)}
              >
                <td onClick={(e) => e.stopPropagation()}>
                  <select
                    className="race-entry-list-page__color-select"
                    value={entry.frameColor ?? ""}
                    style={{
                      backgroundColor: selectedColor,
                      color:
                        entry.frameColor === "black" ? "#ffffff" : "#000000",
                    }}
                    onChange={(e) =>
                      updateEntryLocal(entry.raceId, entry.horseId, {
                        frameColor: e.target.value || null,
                      })
                    }
                    onBlur={() => handleBlurEntry(entry)}
                  >
                    {frameColorOptions.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                        style={{
                          backgroundColor: option.color,
                          color:
                            option.value === "black" ? "#ffffff" : "#000000",
                        }}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </td>

                <td onClick={(e) => e.stopPropagation()}>
                  <select
                    value={entry.frameNo ?? ""}
                    onChange={(e) =>
                      updateEntryLocal(entry.raceId, entry.horseId, {
                        frameNo:
                          e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    onBlur={() => handleBlurEntry(entry)}
                  >
                    <option value="">-</option>
                    {frameNoOptions.map((no) => (
                      <option key={no} value={no}>
                        {no}
                      </option>
                    ))}
                  </select>
                </td>

                <td onClick={(e) => e.stopPropagation()}>
                  <select
                    value={entry.horseNo ?? ""}
                    onChange={(e) =>
                      updateEntryLocal(entry.raceId, entry.horseId, {
                        horseNo:
                          e.target.value === "" ? null : Number(e.target.value),
                      })
                    }
                    onBlur={() => handleBlurEntry(entry)}
                  >
                    <option value="">-</option>
                    {horseNoOptions.map((no) => (
                      <option key={no} value={no}>
                        {no}
                      </option>
                    ))}
                  </select>
                </td>

                <td className="race-entry-list-page__horse-name">
                  {entry.horseName}
                </td>

                <td>{formatHorseSexAge(entry.sex, entry.birthDate)}</td>

                <td onClick={(e) => e.stopPropagation()}>
                  <select
                    className="race-entry-list-page__grade-select"
                    value={entry.grade ?? ""}
                    style={{
                      backgroundColor:
                        gradeColorMap[entry.grade ?? ""] ?? "transparent",
                    }}
                    onChange={(e) =>
                      updateEntryLocal(entry.raceId, entry.horseId, {
                        grade: e.target.value || null,
                      })
                    }
                    onBlur={() => handleBlurEntry(entry)}
                  >
                    <option value="">-</option>
                    {gradeOptions.map((grade) => (
                      <option key={grade} value={grade}>
                        {grade}
                      </option>
                    ))}
                  </select>
                </td>

                <td onClick={(e) => e.stopPropagation()}>
                  <input
                    className="race-entry-list-page__race-comment-input"
                    value={entry.raceComment ?? ""}
                    onChange={(e) =>
                      updateEntryLocal(entry.raceId, entry.horseId, {
                        raceComment: e.target.value,
                      })
                    }
                    onBlur={() => handleBlurEntry(entry)}
                  />
                </td>

                <td>
                  <span
                    className="race-entry-list-page__horse-memo"
                    title={entry.horseMemo ?? ""}
                  >
                    {entry.horseMemo?.trim() ? entry.horseMemo : "-"}
                  </span>
                </td>
              </tr>
            );
          })}

          {entries.length === 0 && (
            <tr>
              <td colSpan={8} className="race-entry-list-page__empty">
                出走馬が登録されていません。
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
