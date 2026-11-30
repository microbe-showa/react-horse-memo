import { useNavigate } from "react-router-dom";
import type { RegistHorseRequest } from "../../types/horse";
import { useEffect, useState } from "react";
import { registHorseApi } from "../../api/horseApi";
import "./HorseRegistPage.scss";
import { checkHorseNameExists } from "../../services/horseService";
import { registRaceEntryApi } from "../../api/raceApi";
import {
  getAutoBreeder,
  getAutoGrandsire,
  getAutoHorseNameStartsWithToOwner,
} from "../../utils/horseRegistUtils";

const initialForm: RegistHorseRequest = {
  name: "",
  sex: "",
  birthDate: "",
  trainer: "",
  trainingCenterId: 0,
  owner: "",
  breeder: "",
  sire: "",
  dam: "",
  bloodmareSire: "",
  grandsire: "",
  memo: "",
};

type UpcomingRace = {
  raceId: number;
  raceDate: string;
  raceName: string;
};

type submitAction = "continue" | "backToList";

export function HorseRegistPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<RegistHorseRequest>(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [nameError, setNameError] = useState("");
  const [checkingName, setCheckingName] = useState(false);
  const [isDuplicateName, setIsDuplicateName] = useState(false);
  const [upcomingRaces, setUpcomingRaces] = useState<UpcomingRace[]>([]);
  const [selectedRaceId, setSelectedRaceId] = useState<number | "">("");

  useEffect(() => {
    document.title = "競走馬登録";
  }, []);

  useEffect(() => {
    const loadUpcomingRaces = async () => {
      const response = await fetch("http://localhost:3000/api/races/upcoming");
      if (!response.ok) {
        return;
      }

      const data = await response.json();
      setUpcomingRaces(data);
    };

    void loadUpcomingRaces();
  }, []);

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("馬名は必須です。");
      return;
    }

    if (isDuplicateName) {
      setError("登録済みの競走馬です。");
      return;
    }

    if (!form.sex.trim()) {
      setError("性別は必須です。");
      return;
    }

    if (!form.birthDate.trim()) {
      setError("生年月日は必須です。");
      return;
    }

    if (!form.trainer.trim()) {
      setError("調教師は必須です。");
      return;
    }

    if (!form.trainingCenterId) {
      setError("所属は必須です。");
      return;
    }

    if (!form.owner.trim()) {
      setError("馬主は必須です。");
      return;
    }

    if (!form.breeder.trim()) {
      setError("生産者は必須です。");
      return;
    }

    if (!form.sire.trim()) {
      setError("父名は必須です。");
      return;
    }

    if (!form.dam.trim()) {
      setError("母名は必須です。");
      return;
    }

    if (!form.bloodmareSire.trim()) {
      setError("母父名は必須です。");
      return;
    }

    if (!form.grandsire.trim()) {
      setError("父父名は必須です。");
      return;
    }

    const nativeEvent = e.nativeEvent as SubmitEvent;
    const submitter = nativeEvent.submitter as HTMLButtonElement | null;
    const action =
      (submitter?.value as submitAction | undefined) ?? "backToList";

    setLoading(true);
    setError("");

    try {
      const createdHorse = await registHorseApi(form);
      if (selectedRaceId !== "") {
        await registRaceEntryApi({
          horseId: createdHorse.id,
          raceId: Number(selectedRaceId),
        });
      }

      if (action === "continue") {
        setForm(initialForm);
        setSelectedRaceId("");
        return;
      }
      navigate("/");
    } catch (e) {
      console.error(e);
      setError("競走馬の登録に失敗しました。");
    } finally {
      setLoading(false);
    }
  };

  const handleBlurName = async () => {
    const trimmedName = form.name.trim();

    const autoOwner = getAutoHorseNameStartsWithToOwner(trimmedName);

    setForm((prev) => ({
      ...prev,
      name: trimmedName,
      owner: autoOwner ?? prev.owner,
    }));

    setNameError("");
    setIsDuplicateName(false);

    if (!trimmedName) {
      return;
    }

    setCheckingName(true);

    try {
      const exists = await checkHorseNameExists(trimmedName);
      if (exists) {
        setNameError("登録済みの競走馬です。");
        setIsDuplicateName(true);
      }
    } catch (e) {
      console.error(e);
      setNameError("馬名重複チェックに失敗しました。");
    } finally {
      setCheckingName(false);
    }
  };

  const trimSpaceAutomatically = (value: string) => {
    return value.trim();
  };

  return (
    <div className="horse-regist-page">
      <div className="horse-regist-page__header">
        <h1>競走馬登録</h1>
      </div>
      <form className="horse-regist-page__form" onSubmit={handleSubmit}>
        <div className="horse-regist-page__row">
          <label htmlFor="name">馬名</label>
          <input
            id="name"
            value={form.name}
            onChange={(e) => {
              setForm((prev) => ({
                ...prev,
                name: e.target.value,
              }));
              setNameError("");
              setIsDuplicateName(false);
              setError("");
            }}
            onBlur={handleBlurName}
          />
        </div>
        {nameError && (
          <p className="horse-regist-page__field-error">{nameError}</p>
        )}
        <div className="horse-regist-page__row">
          <label htmlFor="sex">性別</label>
          <select
            id="sex"
            value={form.sex}
            onChange={(e) => setForm({ ...form, sex: e.target.value })}
          >
            <option value="">選択してください</option>
            <option value="牡">牡</option>
            <option value="牝">牝</option>
            <option value="セ">セ</option>
          </select>
        </div>
        <div className="horse-regist-page__row">
          <label htmlFor="birthDate">生年月日</label>
          <input
            id="birthDate"
            type="date"
            value={form.birthDate}
            onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
          />
        </div>
        <div className="horse-regist-page__row">
          <label htmlFor="trainer">調教師</label>
          <input
            id="trainer"
            value={form.trainer}
            onChange={(e) =>
              setForm({
                ...form,
                trainer: trimSpaceAutomatically(e.target.value),
              })
            }
          />
        </div>
        <div className="horse-regist-page__row">
          <label htmlFor="trainingCenterId">所属</label>
          <select
            id="trainingCenterId"
            value={form.trainingCenterId}
            onChange={(e) =>
              setForm({ ...form, trainingCenterId: Number(e.target.value) })
            }
          >
            <option value="">選択してください</option>
            <option value="1">栗東</option>
            <option value="2">美浦</option>
            <option value="3">その他</option>
          </select>
        </div>
        <div className="horse-regist-page__row">
          <label htmlFor="owner">馬主</label>
          <input
            id="owner"
            value={form.owner}
            onChange={(e) => {
              const owner = trimSpaceAutomatically(e.target.value);
              const breeder = getAutoBreeder(owner);
              setForm((prev) => ({
                ...prev,
                owner,
                breeder: breeder ?? "",
              }));
            }}
          />
        </div>
        <div className="horse-regist-page__row">
          <label htmlFor="breeder">生産者</label>
          <input
            id="breeder"
            value={form.breeder}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                breeder: e.target.value,
              }))
            }
            onBlur={() =>
              setForm((prev) => ({
                ...prev,
                breeder: trimSpaceAutomatically(prev.breeder),
              }))
            }
          />
        </div>
        <div className="horse-regist-page__row">
          <label htmlFor="sire">父</label>
          <input
            id="sire"
            value={form.sire}
            onChange={(e) => {
              const sire = e.target.value;
              const grandsire = getAutoGrandsire(sire.trim());
              setForm((prev) => ({
                ...prev,
                sire,
                grandsire: grandsire ?? "",
              }));
            }}
            onBlur={() => {
              setForm((prev) => ({
                ...prev,
                sire: trimSpaceAutomatically(prev.sire),
              }));
            }}
          />
        </div>
        <div className="horse-regist-page__row">
          <label htmlFor="dam">母</label>
          <input
            id="dam"
            value={form.dam}
            onChange={(e) =>
              setForm({ ...form, dam: trimSpaceAutomatically(e.target.value) })
            }
          />
        </div>
        <div className="horse-regist-page__row">
          <label htmlFor="bloodmareSire">母父</label>
          <input
            id="bloodmareSire"
            value={form.bloodmareSire}
            onChange={(e) =>
              setForm({
                ...form,
                bloodmareSire: trimSpaceAutomatically(e.target.value),
              })
            }
          />
        </div>
        <div className="horse-regist-page__row">
          <label htmlFor="grandsire">父父</label>
          <input
            id="grandsire"
            value={form.grandsire}
            onChange={(e) =>
              setForm({
                ...form,
                grandsire: trimSpaceAutomatically(e.target.value),
              })
            }
          />
        </div>
        <div className="horse-regist-page__row">
          <label htmlFor="memo">メモ</label>
          <textarea
            id="memo"
            value={form.memo}
            onChange={(e) => setForm({ ...form, memo: e.target.value })}
            rows={8}
            className="memo-textarea"
          />
        </div>
        <div className="horse-regist-page__row">
          <label>出走予定</label>
          <select
            value={selectedRaceId}
            onChange={(e) =>
              setSelectedRaceId(
                e.target.value === "" ? "" : Number(e.target.value),
              )
            }
          >
            <option value="">選択してください</option>
            {upcomingRaces.map((race) => (
              <option key={race.raceId} value={race.raceId}>
                {race.raceDate} {race.raceName}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="horse-regist-page__error">{error}</p>}
        <div className="horse-regist-page__actions">
          <button type="button" onClick={() => navigate("/")}>
            戻る
          </button>
          <button
            type="submit"
            value="continue"
            disabled={loading || checkingName || isDuplicateName || !!nameError}
          >
            {loading ? "登録中..." : "さらに登録する"}
          </button>
          <button
            type="submit"
            value="backToList"
            disabled={loading || checkingName || isDuplicateName || !!nameError}
          >
            {loading ? "登録中..." : "登録して一覧へ"}
          </button>
        </div>
      </form>
    </div>
  );
}
