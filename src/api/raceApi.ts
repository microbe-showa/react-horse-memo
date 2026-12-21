import type { RaceApiResponse, RaceEntryHorseInfoResponse, RegistRaceRequest, 
    HorseBulkSearchResponse, BulkRaceEntryResult } from "../types/race";

const RACES_API_PATH = '/api/races'

export const fetchRacesApi = async(): Promise<RaceApiResponse[]> => {
    
    const response = await fetch(RACES_API_PATH)
    if (!response.ok) {
        throw new Error('レース一覧の取得に失敗しました。')
    }

    return response.json() as Promise<RaceApiResponse[]>
}

export const registRaceApi = async(payload: RegistRaceRequest): Promise<void> => {
    
    const response = await fetch(RACES_API_PATH, {
        method: 'POST',
        headers: {
            'Content-Type':'application/json',
        },
        body: JSON.stringify(payload),
    })
    if (!response.ok) {
        throw new Error('レースの登録に失敗しました。')
    }
}

export async function fetchUpcomingRaces() {
    
    const response = await fetch(`${RACES_API_PATH}/upcoming`)
    if (!response.ok) {
        throw new Error('直近開催のレース取得に失敗しました。')
    }
    return response.json()
}

export async function registRaceEntryApi(payload: {
    raceId: number,
    horseId: number
}) {
    const response = await fetch(`http://localhost:3000/api/race-entry`, {
        method: 'POST',
        headers: {
            'Content-Type':'application/json',
        },
        body: JSON.stringify(payload),
    })
    if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error ?? "出走登録に失敗しました。")
    }
    
}

export async function updateRaceEntryApi(payload: {
    raceId: number,
    horseId: number
}) {
    const response = await fetch(`http://localhost:3000/api/race-entry`, {
        method: 'PUT',
        headers: {
            'Content-Type':'application/json',
        },
        body: JSON.stringify(payload),
    })
    if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error ?? "出走登録の更新に失敗しました。")
    }
    
}

export async function fetchRaceEntries(raceId: number): Promise<RaceEntryHorseInfoResponse[]> {
    
    const response = await fetch(`http://localhost:3000/api/races/${raceId}/entries`)
    if (!response.ok) {
        throw new Error("出走馬一覧の取得に失敗しました。")
    }

    return response.json() as Promise<RaceEntryHorseInfoResponse[]>

}

export type RaceForm = {
  raceId: number;
  raceName: string;
  raceDate: string;
  raceCourseId: number | "";
  raceTypeId: number | "";
  distance: number | "";
  racePace: number | "";
  purchaseAmount: number | "";
  refundAmount: number | "";
  comment: string;
};

export async function fetchRaceDetailApi(raceId: number): Promise<RaceForm> {
  const response = await fetch(`http://localhost:3000/api/races/${raceId}`);

  if (!response.ok) {
    throw new Error("レース詳細の取得に失敗しました。");
  }

  return response.json() as Promise<RaceForm>;
}

export async function updateRaceApi(
  raceId: number,
  race: RaceForm,
): Promise<void> {
  const response = await fetch(`http://localhost:3000/api/races/${raceId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(race),
  });

  if (!response.ok) {
    throw new Error("レース情報の更新に失敗しました。");
  }
}

export type updateRaceEntryPayload = {
    grade: string | null;
    analysisComment: string | null;
    frameNo: number | null;
    horseNo: number | null;
    frameColor: string | null;
}

export async function updateRaceEntryDetailApi (
    raceId: number,
    horseId: number,
    payload: updateRaceEntryPayload,
): Promise<void> {
    const response = await fetch(`/api/races/${raceId}/entries/${horseId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
    if (!response.ok) {
        throw new Error("出走馬情報の更新に失敗しました。");
    }

}

export const fetchHorsesByNames = async (
    horseNames: string[]
): Promise<HorseBulkSearchResponse[]> => {

    const response = await fetch(
        "http://localhost:3000/api/horses/bulk-search",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                horseNames,
            }),
        }
    );

    if (!response.ok) {
        throw new Error(
            "競走馬情報の一括取得に失敗しました。"
        );
    }

    return response.json();
}

export async function bulkRegisterRaceEntries(raceId: number, horseIds: number[]): Promise<BulkRaceEntryResult> {
    const response = await fetch("/api/race-entries/bulk-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ raceId, horseIds }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message ?? "一括登録に失敗しました。");
    return data;
}