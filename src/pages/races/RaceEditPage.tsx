import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  fetchRaceDetailApi,
  updateRaceApi,
  type RaceForm,
} from "../../api/raceApi";
import { CurrencyInput } from "../../components/CurrencyInput/CurrencyInput";
import "./RaceEditPage.scss";

const initialForm: RaceForm = {
  raceId: 0,
  raceName: "",
  raceDate: "",
  raceCourseId: "",
  raceTypeId: "",
  distance: "",
  racePace: "",
  purchaseAmount: 0,
  refundAmount: 0,
  comment: "",
};

export function RaceEditPage() {
  const { raceId } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState<RaceForm>(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadRace = async () => {
      try {
        if (!raceId) return;

        const data = await fetchRaceDetailApi(Number(raceId));
        setForm({
          ...data,
          raceName: data.raceName ?? "",
          raceDate: data.raceDate ?? "",
          raceCourseId: data.raceCourseId ?? "",
          raceTypeId: data.raceTypeId ?? "",
          distance: data.distance ?? "",
          racePace: data.racePace ?? "",
          purchaseAmount: data.purchaseAmount ?? 0,
          refundAmount: data.refundAmount ?? 0,
          comment: data.comment ?? "",
        });
      } catch (e) {
        console.error(e);
        setError("レース情報の取得に失敗しました。");
      }
    };

    void loadRace();
  }, [raceId]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!raceId) return;

    setError("");

    if (!form.raceName.trim()) {
      setError("レース名は必須です。");
      return;
    }

    if (!form.raceDate) {
      setError("開催日は必須です。");
      return;
    }

    try {
      setLoading(true);
      await updateRaceApi(Number(raceId), form);
      navigate("/races");
    } catch (e) {
      console.error(e);
      setError("レース情報の更新に失敗しました。");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="race-edit-page">
      <h1>レース編集</h1>

      {error && <p className="race-edit-page__error">{error}</p>}

      <form className="race-edit-page__form" onSubmit={handleSubmit}>
        <div className="race-edit-page__row">
          <div className="race-edit-page__form-group">
            <label>レース名</label>
            <input
              value={form.raceName}
              onChange={(e) => setForm({ ...form, raceName: e.target.value })}
            />
          </div>

          <div className="race-edit-page__form-group">
            <label>開催日</label>
            <input
              type="date"
              value={form.raceDate}
              onChange={(e) => setForm({ ...form, raceDate: e.target.value })}
            />
          </div>
        </div>

        <div className="race-edit-page__row">
          <div className="race-edit-page__form-group">
            <label>競馬場</label>
            <select
              value={form.raceCourseId}
              onChange={(e) =>
                setForm({
                  ...form,
                  raceCourseId:
                    e.target.value === "" ? "" : Number(e.target.value),
                })
              }
            >
              <option value="">選択してください</option>
              <option value={1}>札幌</option>
              <option value={2}>函館</option>
              <option value={3}>福島</option>
              <option value={4}>新潟</option>
              <option value={5}>東京</option>
              <option value={6}>中山</option>
              <option value={7}>中京</option>
              <option value={8}>京都</option>
              <option value={9}>阪神</option>
              <option value={10}>小倉</option>
            </select>
          </div>

          <div className="race-edit-page__form-group">
            <label>レース種別</label>
            <select
              value={form.raceTypeId}
              onChange={(e) =>
                setForm({
                  ...form,
                  raceTypeId:
                    e.target.value === "" ? "" : Number(e.target.value),
                })
              }
            >
              <option value="">選択してください</option>
              <option value={1}>芝</option>
              <option value={2}>ダート</option>
              <option value={3}>障害</option>
            </select>
          </div>
        </div>

        <div className="race-edit-page__row">
          <div className="race-edit-page__form-group">
            <label>距離（m）</label>
            <input
              type="number"
              value={form.distance}
              onChange={(e) =>
                setForm({
                  ...form,
                  distance: e.target.value === "" ? "" : Number(e.target.value),
                })
              }
            />
          </div>

          <div className="race-edit-page__form-group">
            <label>ペース</label>
            <select
              value={form.racePace}
              onChange={(e) =>
                setForm({
                  ...form,
                  racePace: e.target.value === "" ? "" : Number(e.target.value),
                })
              }
            >
              <option value="">選択してください</option>
              <option value={1}>ハイ</option>
              <option value={2}>ミドル</option>
              <option value={3}>スロー</option>
            </select>
          </div>
        </div>

        <div className="race-edit-page__row">
          <div className="race-edit-page__form-group">
            <label>購入金額</label>
            <CurrencyInput
              value={form.purchaseAmount}
              onChange={(value) =>
                setForm({
                  ...form,
                  purchaseAmount: value,
                })
              }
            />
          </div>

          <div className="race-edit-page__form-group">
            <label>払戻金額</label>
            <CurrencyInput
              value={form.refundAmount}
              onChange={(value) =>
                setForm({
                  ...form,
                  refundAmount: value,
                })
              }
            />
          </div>
        </div>

        <div className="race-edit-page__row">
          <div className="race-edit-page__form-group">
            <label>コメント</label>
            <textarea
              value={form.comment}
              onChange={(e) => setForm({ ...form, comment: e.target.value })}
            />
          </div>
        </div>

        <div className="race-edit-page__actions">
          <button
            type="submit"
            className="race-edit-page__submit-button"
            disabled={loading}
          >
            更新する
          </button>

          <button
            type="button"
            className="race-edit-page__back-button"
            onClick={() => navigate("/races")}
          >
            戻る
          </button>
        </div>
      </form>
    </div>
  );
}
