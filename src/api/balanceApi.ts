import type { BalanceGroup, BalanceSummary } from "../types/balance";

const API_BASE_URL = "http://localhost:3000";

export async function fetchBalanceSummary (
    year: number,
    groupBy: BalanceGroup,
): Promise<BalanceSummary[]> {
    const response = await fetch(`${API_BASE_URL}/api/balance?year=${year}&groupBy=${groupBy}`);
    if (!response.ok) {
        throw new Error("収支情報の取得に失敗しました。");
    }
    return response.json();

}