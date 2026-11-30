import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import "./HorseEditPage.scss";

type Horse = {
  id: number;
  name: string;
  sex: string;
  birthDate: string | null;
  trainer: string | null;
  trainingCenterId: number | null;
  owner: string | null;
  breeder: string | null;
  sire: string | null;
  dam: string | null;
  bloodmareSire: string | null;
  grandsire: string | null;
  memo: string | null;
  nextRaceId: number | null;
  nextRaceName: string | null;
  nextRaceDate: string | null;
};

type UpcomingRace = {
  raceId: number;
  raceName: string;
  raceDate: string;
};

const API_BASE_URL = "http://localhost:3000";

export function HorseEditPage() {
  const { horseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo =
    (location.state as { returnTo?: string } | null)?.returnTo ?? "/";

  const [horse, setHorse] = useState<Horse | null>(null);
  const [error, setError] = useState("");

  const [upcomingRaces, setUpcomingRaces] = useState<UpcomingRace[]>([]);
  const [selectedRaceId, setSelectedRaceId] = useState<number | "" | "cancel">(
    "",
  );
  const [originalRaceId, setOriginalRaceId] = useState<number | null>(null);

  useEffect(() => {
    const loadHorse = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/horses/${horseId}`);

        if (!response.ok) {
          throw new Error();
        }

        const data = await response.json();
        setHorse(data);
        setSelectedRaceId(data.nextRaceId ?? "");
        setOriginalRaceId(data.nextRaceId ?? null);
      } catch {
        setError("競走馬情報の取得に失敗しました。");
      }
    };

    void loadHorse();
  }, [horseId]);

  useEffect(() => {
    if (!horse?.name) {
      return;
    }

    document.title = horse.name;
    return () => {
      document.title = "";
    };
  }, [horse?.name]);

  useEffect(() => {
    const loadUpcomingRaces = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/races/upcoming`);
        if (!response.ok) {
          throw new Error();
        }

        const data = await response.json();
        setUpcomingRaces(data);
      } catch {
        setError("出走予定のレースの取得に失敗しました。");
      }
    };

    void loadUpcomingRaces();
  }, []);

  const updateValue = (key: keyof Horse, value: string | number | null) => {
    if (!horse) return;
    setHorse({ ...horse, [key]: value });
  };

  const handleSubmit = async () => {
    if (!horse) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/horses/${horse.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(horse),
      });

      if (!response.ok) {
        throw new Error();
      }

      if (selectedRaceId === "cancel") {
        if (originalRaceId === null) {
          throw new Error();
        }

        if (originalRaceId !== null) {
          const deleteRaceEntryResponse = await fetch(
            `${API_BASE_URL}/api/race-entry`,
            {
              method: "DELETE",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                horseId: horse.id,
                raceId: originalRaceId,
              }),
            },
          );

          if (!deleteRaceEntryResponse.ok) {
            throw new Error();
          }
        }
      } else if (selectedRaceId !== "") {
        const method = originalRaceId ? "PUT" : "POST";
        const raceEntryResponse = await fetch(
          `${API_BASE_URL}/api/race-entry`,
          {
            method,
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              horseId: horse.id,
              raceId: Number(selectedRaceId),
              originalRaceId,
            }),
          },
        );

        if (!raceEntryResponse.ok) {
          throw new Error();
        }
      }

      navigate(returnTo);
    } catch {
      setError("更新に失敗しました。");
    }
  };

  if (error) {
    return <p className="horse-edit-page__error">{error}</p>;
  }

  if (!horse) {
    return <p>読み込み中...</p>;
  }

  return (
    <div className="horse-edit-page">
      <div className="horse-edit-page__header">
        <h1>{horse.name}</h1>

        <div className="horse-edit-page__actions">
          <button type="button" onClick={handleSubmit}>
            更新
          </button>
          <button type="button" onClick={() => navigate(returnTo)}>
            戻る
          </button>
        </div>
      </div>

      <div className="horse-edit-page__form">
        <div className="horse-edit-page__memo-area">
          <label>メモ</label>
          <textarea
            value={horse.memo ?? ""}
            onChange={(e) => updateValue("memo", e.target.value)}
          />
        </div>
        <div className="horse-edit-page__next-race-area">
          <label>出走予定</label>
          <select
            value={selectedRaceId}
            onChange={(e) => {
              const value = e.target.value;
              if (value === "cancel") {
                setSelectedRaceId("cancel");
                return;
              }
              setSelectedRaceId(e.target.value === "" ? "" : Number(value));
            }}
          >
            <option value="">選択してください</option>
            {upcomingRaces.map((race) => (
              <option key={race.raceId} value={race.raceId}>
                {race.raceDate} {race.raceName}
              </option>
            ))}
            <option value="cancel">出走取消</option>
          </select>
        </div>

        <div className="horse-edit-page__grid">
          <label>
            馬名
            <input
              value={horse.name}
              onChange={(e) =>
                updateValue("name", e.target.value.replace(/\s+/g, ""))
              }
            />
          </label>

          <label>
            性別
            <select
              value={horse.sex}
              onChange={(e) => updateValue("sex", e.target.value)}
            >
              <option value="">選択してください</option>
              <option value="牡">牡</option>
              <option value="牝">牝</option>
              <option value="セ">セ</option>
            </select>
          </label>

          <label>
            生年月日
            <input
              type="date"
              value={horse.birthDate ?? ""}
              onChange={(e) => updateValue("birthDate", e.target.value)}
            />
          </label>

          <label>
            調教師
            <input
              value={horse.trainer ?? ""}
              onChange={(e) =>
                updateValue("trainer", e.target.value.replace(/\s+/g, ""))
              }
            />
          </label>

          <label>
            所属トレセン
            <select
              value={horse.trainingCenterId ?? ""}
              onChange={(e) =>
                updateValue(
                  "trainingCenterId",
                  e.target.value === "" ? null : Number(e.target.value),
                )
              }
            >
              <option value="">選択してください</option>
              <option value={1}>栗東</option>
              <option value={2}>美浦</option>
            </select>
          </label>

          <label>
            馬主
            <input
              value={horse.owner ?? ""}
              onChange={(e) =>
                updateValue("owner", e.target.value.replace(/\s+/g, ""))
              }
            />
          </label>

          <label>
            生産者
            <input
              value={horse.breeder ?? ""}
              onChange={(e) =>
                updateValue("breeder", e.target.value.replace(/\s+/g, ""))
              }
            />
          </label>

          <label>
            父
            <input
              value={horse.sire ?? ""}
              onChange={(e) =>
                updateValue("sire", e.target.value.replace(/\s+/g, ""))
              }
            />
          </label>

          <label>
            母
            <input
              value={horse.dam ?? ""}
              onChange={(e) =>
                updateValue("dam", e.target.value.replace(/\s+/g, ""))
              }
            />
          </label>

          <label>
            母父
            <input
              value={horse.bloodmareSire ?? ""}
              onChange={(e) =>
                updateValue("bloodmareSire", e.target.value.replace(/\s+/g, ""))
              }
            />
          </label>
          <div className="horse-edit-page__form-group">
            <label>
              父父
              <input
                value={horse.grandsire ?? ""}
                onChange={(e) =>
                  updateValue("grandsire", e.target.value.replace(/\s+/g, ""))
                }
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
