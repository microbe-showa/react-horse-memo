import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./RaceRegistPage.scss";
import type { RegistRaceRequest } from "../../types/race";
import { registRaceApi } from "../../api/raceApi";

export function RaceRegistPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [courseId, setCourseId] = useState<number | "">("");
  const [typeId, setTypeId] = useState<number | "">("");
  const [distance, setDistance] = useState("");
  const [paceId, setPaceId] = useState<number | "">("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "レース登録";
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("レース名は必須です。");
      return;
    }

    if (!date.trim()) {
      setError("開催日は必須です。");
      return;
    }

    if (courseId === "") {
      setError("競馬場は必須です。");
      return;
    }

    if (typeId === "") {
      setError("レース種別は必須です。");
      return;
    }

    if (!distance.trim()) {
      setError("距離は必須です。");
      return;
    }

    const numericDistance = Number(distance);

    if (!Number.isInteger(numericDistance) || numericDistance <= 0) {
      setError("距離は1以上の整数で入力してください。");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const payload: RegistRaceRequest = {
        raceName: name.trim(),
        raceDate: date,
        raceCourseId: courseId,
        raceTypeId: typeId,
        distance: numericDistance,
        racePace: paceId === "" ? null : paceId,
        comment,
      };

      await registRaceApi(payload);
      navigate("/races");
    } catch (e) {
      console.error(e);

      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError("レース登録に失敗しました。");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="race-regist-page">
      <h1>レース登録</h1>

      <form className="race-regist-page__form" onSubmit={handleSubmit}>
        <div className="race-regist-page__row">
          <div className="race-regist-page__form-group">
            <label htmlFor="race-name">レース名</label>
            <input
              id="race-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="race-regist-page__form-group">
            <label htmlFor="race-date">開催日</label>
            <input
              id="race-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              disabled={loading}
              required
            />
          </div>
        </div>

        <div className="race-regist-page__row">
          <div className="race-regist-page__form-group">
            <label htmlFor="race-course">競馬場</label>
            <select
              id="race-course"
              value={courseId}
              onChange={(e) =>
                setCourseId(e.target.value === "" ? "" : Number(e.target.value))
              }
              disabled={loading}
              required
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

          <div className="race-regist-page__form-group">
            <label htmlFor="race-type">レース種別</label>
            <select
              id="race-type"
              value={typeId}
              onChange={(e) =>
                setTypeId(e.target.value === "" ? "" : Number(e.target.value))
              }
              disabled={loading}
              required
            >
              <option value="">選択してください</option>
              <option value={1}>芝</option>
              <option value={2}>ダート</option>
              <option value={3}>その他</option>
            </select>
          </div>
        </div>

        <div className="race-regist-page__row">
          <div className="race-regist-page__form-group">
            <label htmlFor="distance">距離（m）</label>
            <input
              id="distance"
              type="number"
              min={1}
              step={1}
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          <div className="race-regist-page__form-group">
            <label htmlFor="race-pace">ペース</label>
            <select
              id="race-pace"
              value={paceId}
              onChange={(e) =>
                setPaceId(e.target.value === "" ? "" : Number(e.target.value))
              }
              disabled={loading}
            >
              <option value="">選択してください</option>
              <option value={1}>ハイ</option>
              <option value={2}>ミドル</option>
              <option value={3}>スロー</option>
            </select>
          </div>
        </div>

        <div className="race-regist-page__row">
          <div className="race-regist-page__form-group">
            <label htmlFor="race-comment">コメント</label>
            <textarea
              id="race-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        {error && <p className="race-regist-page__error">{error}</p>}

        <div className="race-regist-page__actions">
          <button type="submit" className="primary" disabled={loading}>
            {loading ? "登録中..." : "登録する"}
          </button>

          <button
            type="button"
            className="secondary"
            disabled={loading}
            onClick={() => navigate("/races")}
          >
            戻る
          </button>
        </div>
      </form>
    </div>
  );
}
