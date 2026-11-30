import { useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { fetchBalanceSummary } from "../../api/balanceApi";
import type { BalanceGroup, BalanceSummary } from "../../types/balance";

import "./BalancePage.scss";

const currentYear = new Date().getFullYear();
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

export function BalancePage() {
  const navigate = useNavigate();
  const [year, setYear] = useState(currentYear);
  const [groupBy, setGroupBy] = useState<BalanceGroup>("month");
  const [rows, setRows] = useState<BalanceSummary[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "収支一覧";
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        setError("");

        const data = await fetchBalanceSummary(year, groupBy);

        setRows(data);
      } catch (e) {
        console.error(e);
        setError("収支情報の取得に失敗しました。");
      }
    };

    void load();
  }, [year, groupBy]);

  const total = useMemo(() => {
    const purchaseAmount = rows.reduce(
      (sum, row) => sum + row.purchaseAmount,
      0,
    );
    const refundAmount = rows.reduce((sum, row) => sum + row.refundAmount, 0);
    const raceCount = rows.reduce((sum, row) => sum + row.raceCount, 0);
    const hitRaceCount = rows.reduce((sum, row) => sum + row.hitRaceCount, 0);

    return {
      purchaseAmount,
      refundAmount,

      profitAmount: refundAmount - purchaseAmount,

      recoveryRate:
        purchaseAmount === 0
          ? 0
          : Math.round((refundAmount / purchaseAmount) * 100),

      raceCount,
      hitRaceCount,

      hitRate:
        raceCount === 0 ? 0 : Math.round((hitRaceCount / raceCount) * 100),
    };
  }, [rows]);

  const formatMoney = (value: number) => value.toLocaleString("ja-JP");

  return (
    <div className="balance-page">
      <h1>収支一覧</h1>

      <div className="balance-page__controls">
        <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {Array.from({ length: 10 }, (_, i) => currentYear - i).map(
            (value) => (
              <option key={value} value={value}>
                {value}年
              </option>
            ),
          )}
        </select>

        <div className="balance-page__tabs">
          <button
            type="button"
            className={groupBy === "month" ? "active" : ""}
            onClick={() => setGroupBy("month")}
          >
            月別
          </button>

          <button
            type="button"
            className={groupBy === "meeting" ? "active" : ""}
            onClick={() => setGroupBy("meeting")}
          >
            開催別
          </button>

          <button
            type="button"
            className={groupBy === "course" ? "active" : ""}
            onClick={() => setGroupBy("course")}
          >
            競馬場別
          </button>
          <button
            type="button"
            className="active"
            onClick={() => navigate("/")}
          >
            競走馬検索
          </button>
          <button
            type="button"
            className="active"
            onClick={() => navigate("/races")}
          >
            レース一覧
          </button>
        </div>
      </div>

      {error && <p className="balance-page__error">{error}</p>}

      <div className="balance-page__table-wrapper">
        <table className="balance-page__table">
          <thead>
            <tr>
              <th>
                {groupBy === "month"
                  ? "月"
                  : groupBy === "meeting"
                    ? "開催"
                    : "競馬場"}
              </th>

              <th>購入金額</th>
              <th>払戻金額</th>
              <th>収支</th>
              <th>回収率</th>
              <th>購入R数</th>
              <th>的中R数</th>
              <th>的中率</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <td>
                  {groupBy === "course"
                    ? (raceCourseMap[Number(row.label)] ?? row.label)
                    : row.label}
                </td>

                <td>{formatMoney(row.purchaseAmount)}円</td>

                <td>{formatMoney(row.refundAmount)}円</td>

                <td
                  className={
                    row.profitAmount > 0
                      ? "plus"
                      : row.profitAmount < 0
                        ? "minus"
                        : ""
                  }
                >
                  {row.profitAmount > 0 && "+"}
                  {formatMoney(row.profitAmount)}円
                </td>

                <td className={row.recoveryRate >= 100 ? "plus" : ""}>
                  {row.recoveryRate}%
                </td>

                <td>{row.raceCount}</td>
                <td>{row.hitRaceCount}</td>
                <td>{row.hitRate}%</td>
              </tr>
            ))}
          </tbody>

          <tfoot>
            <tr>
              <th>合計</th>

              <th>{formatMoney(total.purchaseAmount)}円</th>

              <th>{formatMoney(total.refundAmount)}円</th>

              <th
                className={
                  total.profitAmount > 0
                    ? "plus"
                    : total.profitAmount < 0
                      ? "minus"
                      : ""
                }
              >
                {total.profitAmount > 0 && "+"}
                {formatMoney(total.profitAmount)}円
              </th>

              <th>{total.recoveryRate}%</th>
              <th>{total.raceCount}</th>
              <th>{total.hitRaceCount}</th>
              <th>{total.hitRate}%</th>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
