export type RaceApiResponse = {
    race_id: number
    race_name: string | null
    race_date: string
    race_cource_id: number
    race_type_id: number
    distance: number | null
    race_pace: number | null
    purchase_amount: number | null
    refund_amount: number | null
    comment: string | null
}

export type Race = {
    raceId: number
    raceName: string | null
    raceDate: string
    raceCourseId: number
    raceTypeId: number
    distance: number | null
    racePace: number | null
    purchaseAmount: number | null
    refundAmount: number | null
    comment: string | null
}

export type RegistRaceRequest = {
    raceName: string
    raceDate: string
    raceCourseId: number
    raceTypeId: number
    distance: number
    racePace: number | null
    comment: string | null
}

export type RaceEntryHorseInfoResponse = {
    raceId: number
    raceName: string
    horseId: number
    grade: string | null
    raceComment: string | null
    frameNo: number | null
    horseNo: number | null
    frameColor: string | null
    horseName: string | null
    sex: string | null
    birthDate: string | null
    horseMemo: string | null
}

export interface HorseBulkSearchResponse {
    horseId: number;
    horseName: string;
    horseMemo: string | null;
}

export type UpcomingRace = Pick<Race, "raceId" | "raceName" | "raceDate">;
export type BulkRaceEntryResult = { insertedCount: number; skippedCount: number };