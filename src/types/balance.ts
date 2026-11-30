export type BalanceGroup = "month" | "meeting" | "course";

export type BalanceSummary = {
    label: string;
    purchaseAmount: number;
    refundAmount: number;
    profitAmount: number;
    recoveryRate: number;
    raceCount: number;
    hitRaceCount: number;
    hitRate: number;
}