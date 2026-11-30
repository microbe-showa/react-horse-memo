import { fetchRacesApi, registRaceApi } from "../api/raceApi";
import type { Race, RaceApiResponse, RegistRaceRequest} from '../types/race'

export const convertRace = (apiRace: RaceApiResponse): Race => {
    return {
        raceId: apiRace.race_id,
        raceName: apiRace.race_name,
        raceDate: apiRace.race_date,
        raceCourseId: apiRace.race_cource_id,
        raceTypeId: apiRace.race_type_id,
        racePace: apiRace.race_pace,
        distance: apiRace.distance,
        purchaseAmount: apiRace.purchase_amount,
        refundAmount: apiRace.refund_amount,
        comment: apiRace.comment
    }
}

export const fetchRaces = async(): Promise<Race[]> => {
    const apiRaces = await fetchRacesApi()
    return apiRaces.map(convertRace)
}

export const registRace = async (payload: RegistRaceRequest): Promise<void> => {
    await registRaceApi(payload)
}