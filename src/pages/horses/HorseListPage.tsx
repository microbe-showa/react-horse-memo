import { HorseRaceImportModal } from "./HorseRaceImportModal";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchHorses } from "../../services/horseService";
import type { Horse } from "../../types/horse";
import "./HorseListPage.scss";
import {
  updateRaceEntryApi,
  fetchUpcomingRaces,
  registRaceEntryApi,
} from "../../api/raceApi";
import type { UpcomingRace } from "../../types/race";
import { formatHorseSexAge } from "../../utils/horseUtils";

export function HorseListPage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [showRetired, setShowRetired] = useState(false);
  const [horses, setHorses] = useState<Horse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedHorseId, setSelectedHorseId] = useState<number | null>(null);
  const [selectedHorseName, setSelectedHorseName] = useState("");
  const [races, setRaces] = useState<UpcomingRace[]>([]);
  const [selectedRaceId, setSelectedRaceId] = useState<number | "">("");
  const [seletedEntryRaceId, setSelectedEntryRaceId] = useState<number | null>(
    null,
  );

  useEffect(() => {
    document.title = "競走馬検索";
  }, []);

  const executeSearch = async (keyword: string, retired: boolean) => {
    const trimmedKeyword = keyword.trim();

    if (!trimmedKeyword) {
      setHorses([]);
      setSearched(false);
      setError("");
      return;
    }

    setLoading(true);
    setError("");
    setSearched(true);

    try {
      const result = await searchHorses({
        name: trimmedKeyword,
        showRetired: retired,
      });
      setHorses(result);
    } catch (err) {
      console.error(err);
      setError("競走馬一覧の取得に失敗しました。");
      setHorses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    await executeSearch(keyword, showRetired);
  };

  const handleChangeShowRetired = async (checked: boolean) => {
    setShowRetired(checked);

    if (!keyword.trim()) {
      return;
    }

    await executeSearch(keyword, checked);
  };

  const handleClickEntry = async (
    e: React.MouseEvent,
    horseId: number,
    horseName: string,
    nextRaceId: number | null,
  ) => {
    e.stopPropagation();
    setSelectedHorseId(horseId);
    setSelectedHorseName(horseName);
    setSelectedEntryRaceId(nextRaceId);
    setSelectedRaceId(nextRaceId ?? "");
    setError("");

    const data = await fetchUpcomingRaces();
    setRaces(data);

    setIsModalOpen(true);
  };

  // const handleClickRaceEntry = (
  //   e: React.MouseEvent<HTMLButtonElement>,
  //   horse: Horse,
  // ) => {
  //   e.stopPropagation();
  //   setSelectedHorseId(horse.id);
  //   setSelectedHorseName(horse.name);
  //   setSelectedRaceId(horse.nextRaceId ?? "");
  //   setIsModalOpen(true);
  // };

  const handleSubmitRaceEntry = async () => {
    if (!selectedHorseId || selectedRaceId === "") {
      setError("レースを選択してください。");
      return;
    }

    try {
      setError("");
      let exeCount;
      if (seletedEntryRaceId) {
        exeCount = await updateRaceEntryApi({
          raceId: Number(selectedRaceId),
          horseId: selectedHorseId,
        });
        console.log("updateRaceEntryApi executed");
        console.log("exeCount = ", exeCount);
      } else {
        exeCount = await registRaceEntryApi({
          raceId: Number(selectedRaceId),
          horseId: selectedHorseId,
        });
        console.log("registRaceEntryApi executed");
        console.log("exeCount = ", exeCount);
      }

      await executeSearch(keyword, showRetired);
    } catch (err) {
      console.error(err);
      setError("出走登録に失敗しました。");
    } finally {
      setIsModalOpen(false);
      setSelectedRaceId("");
      setSelectedHorseId(null);
      setSelectedHorseName("");
    }
  };

  return (
    <div className="horse-list-page">
      <div className="horse-list-page__header">
        <h1 className="horse-list-page__title">競走馬検索</h1>
        <div className="horse-list-page__header-actions">
          <button
            type="button"
            className="horse-list-page__action-button"
            onClick={() => setIsBulkOpen(true)}
          >
            出走予定馬一括登録
          </button>
          <button
            type="button"
            className="horse-list-page__action-button"
            onClick={() => navigate("/horses/new")}
          >
            新規登録
          </button>
          <button
            type="button"
            className="horse-list-page__action-button"
            onClick={() => navigate("/races/new")}
          >
            レース登録
          </button>
          <button
            type="button"
            className="horse-list-page__action-button"
            onClick={() => navigate("/races")}
          >
            レース一覧
          </button>
          <button
            type="button"
            className="horse-list-page__action-button"
            onClick={() => navigate("/races/import")}
          >
            出走馬取込
          </button>
          <button
            type="button"
            className="horse-list-page__action-button"
            onClick={() => navigate("/balance")}
          >
            収支一覧
          </button>
        </div>
      </div>

      <form className="horse-list-page__search-area" onSubmit={handleSearch}>
        <input
          type="text"
          className="horse-list-page__search-input"
          placeholder="馬名を入力してください"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <button type="submit" className="horse-list-page__search-button">
          検索
        </button>
        <label className="horse-list-page__checkbox-lael">
          <input
            type="checkbox"
            checked={showRetired}
            onChange={(e) => handleChangeShowRetired(e.target.checked)}
          />
          引退馬も表示
        </label>
      </form>

      {!searched && (
        <p className="horse-list-page__message">馬名を入力してください</p>
      )}
      {loading && <p className="horse-list-page__message">読み込み中...</p>}
      {error && (
        <p className="horse-list-page__message horse-list-page__message--error">
          {error}
        </p>
      )}
      {searched && !loading && !error && (
        <table className="horse-list-page__table">
          <thead>
            <tr>
              <th>馬名</th>
              <th>性 / 年</th>
              <th>父 / 母父</th>
              <th>調教師</th>
              <th>所属</th>
              <th>生産者</th>
              <th>次走</th>
            </tr>
          </thead>
          <tbody>
            {horses.length === 0 ? (
              <tr>
                <td colSpan={7} className="horse-list-page__empty">
                  該当する馬がいません
                </td>
              </tr>
            ) : (
              horses.map((horse) => {
                return (
                  <tr
                    key={horse.id}
                    className="horse-list-page__row"
                    onClick={() => navigate(`/horses/${horse.id}/edit`)}
                  >
                    <td>{horse.name}</td>
                    <td>{formatHorseSexAge(horse.sex, horse.birthDate)}</td>
                    <td>
                      {horse.sire} / {horse.bloodmareSire}
                    </td>
                    <td>{horse.trainer}</td>
                    <td>{horse.trainingCenterName}</td>
                    <td>{horse.breeder}</td>
                    <td className="horse-list-page__next-race">
                      {horse.nextRaceId ? (
                        `${horse.nextRaceName}`
                      ) : (
                        <button
                          type="button"
                          className="horse-list-page__entry-button"
                          onClick={(e) =>
                            handleClickEntry(
                              e,
                              horse.id,
                              horse.name,
                              horse.nextRaceId ?? null,
                            )
                          }
                        >
                          出走登録
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      )}
      {isBulkOpen && (
        <HorseRaceImportModal
          onClose={() => setIsBulkOpen(false)}
          onRegistered={() => executeSearch(keyword, showRetired)}
        />
      )}
      {isModalOpen && (
        <div
          className="horse-list-page__modal-overlay"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="horse-list-page__modal-race-item"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="horse-list-page__modal-title">
              {selectedHorseName}の出走登録
            </h3>
            <div className="horse-list-page__modal-row">
              <select
                className="horse-list-page__modal-select"
                value={selectedRaceId}
                onChange={(e) => setSelectedRaceId(Number(e.target.value))}
              >
                <option value="">レースを選択してください</option>
                {races.map((race) => (
                  <option key={race.raceId} value={race.raceId}>
                    {race.raceDate} {race.raceName}
                  </option>
                ))}
              </select>
              <button onClick={handleSubmitRaceEntry}>登録</button>
              <button onClick={() => setIsModalOpen(false)}>閉じる</button>
            </div>
            <p className="horse-list-page__modal-error">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
