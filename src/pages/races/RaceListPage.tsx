import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchRaces } from "../../services/raceService";
import type { Race } from "../../types/race";
import "./RaceListPage.scss";

const raceCourseMap: Record<number, string> = {
  1: "札幌",
  2: "函館",
  3: "福島",
  4: "新潟",
  5: "東京",
  6: "中山",
  7: "中京",
  8: "京都",
  9: "阪神",
  10: "小倉",
};

const raceTypeMap: Record<number, string> = {
  1: "芝",
  2: "ダート",
  3: "その他",
};

function formatDate(date: string): string {
  if (!date) {
    return "";
  }

  return date.replaceAll("-", "/");
}

function getRaceCourseLabel(raceCourseId: number): string {
  return raceCourseMap[raceCourseId] ?? "";
}

function getRaceTypeLabel(raceTypeId: number): string {
  return raceTypeMap[raceTypeId] ?? "";
}

export function RaceListPage() {
  const navigate = useNavigate();

  const [races, setRaces] = useState<Race[]>([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadRaces = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await fetchRaces();
      console.log("data = ", data);
      console.log("Array.isArray(data) = ", Array.isArray(data));
      setRaces(data);
    } catch (e) {
      console.error(e);
      setError("レース一覧の取得に失敗しました。");
      setRaces([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "レース一覧";
  }, []);

  useEffect(() => {
    void loadRaces();
  }, []);

  const filteredRaces = useMemo(() => {
    const trimmedKeyword = keyword.trim().toLowerCase();

    if (!trimmedKeyword) {
      return races;
    }

    return races.filter((race) => {
      const raceName = (race.raceName ?? "").toLowerCase();
      const raceCourse = getRaceCourseLabel(race.raceCourseId).toLowerCase();

      return (
        raceName.includes(trimmedKeyword) || raceCourse.includes(trimmedKeyword)
      );
    });
  }, [keyword, races]);

  const handleClickRegist = () => {
    navigate("/races/new");
  };

  const handleClickHorseList = () => {
    navigate("/");
  };

  const handleClickRaceRow = (raceId: number) => {
    navigate(`/races/${raceId}/edit`);
  };

  const getAmountClassName = (
    purchaseAmount: number | null | undefined,
    refundAmount: number | null | undefined,
  ) => {
    const purchase = purchaseAmount ?? 0;
    const refund = refundAmount ?? 0;

    if (purchase === 0 && refund === 0) {
      return "";
    }

    if (refund >= purchase) {
      return "race-list-page__row--profit";
    }

    if (refund > 0) {
      return "race-list-page__row--loss";
    }
  };

  return (
    <div className="race-list-page">
      <div className="race-list-page__header">
        <h1>レース一覧</h1>
        <div className="race-list-page__header-actions">
          <button
            type="button"
            className="race-list-page__primary-button"
            onClick={handleClickRegist}
          >
            登録
          </button>
          <button
            type="button"
            className="race-list-page__secondary-button"
            onClick={handleClickHorseList}
          >
            競走馬検索
          </button>
          <button
            type="button"
            className="race-list-page__secondary-button"
            onClick={() => navigate("/balance")}
          >
            収支一覧
          </button>
        </div>
      </div>
      <div className="race-list-page__toolbar">
        <div className="race-list-page__search-area">
          <span className="race-list-page__search-label">検索</span>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="レース名/開催地で絞り込み"
            className="race-list-page__search-input"
          />
        </div>
      </div>

      {loading && <p>読み込み中...</p>}
      {error && <p className="race-list-page__error">{error}</p>}

      {!loading && !error && (
        <div className="race-list-page__table-wrapper">
          <table className="race-list-page__table">
            <thead>
              <tr>
                <th>日付</th>
                <th>レース名</th>
                <th>開催地</th>
                <th>芝/ダ</th>
                <th>距離</th>
                <th>コメント</th>
                <th>出走馬</th>
              </tr>
            </thead>
            <tbody>
              {filteredRaces.map((race) => (
                <tr
                  key={race.raceId}
                  className={`race-list-page__row ${getAmountClassName(race.purchaseAmount, race.refundAmount)}`}
                  onClick={() => handleClickRaceRow(race.raceId)}
                >
                  <td>{formatDate(race.raceDate)}</td>
                  <td className="race-list-page__race-name">{race.raceName}</td>
                  <td>{getRaceCourseLabel(race.raceCourseId)}</td>
                  <td>{getRaceTypeLabel(race.raceTypeId)}</td>
                  <td>{race.distance}m</td>
                  <td>
                    <span
                      className="race-list-page__comment"
                      title={race.comment ?? ""}
                    >
                      {race.comment?.trim() ? race.comment : "—"}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="race-list-page__entry-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/races/${race.raceId}/entries`);
                      }}
                    >
                      出走馬
                    </button>
                  </td>
                </tr>
              ))}

              {filteredRaces.length === 0 && (
                <tr>
                  <td colSpan={7} className="race-list-page__empty">
                    レースがありません。
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
