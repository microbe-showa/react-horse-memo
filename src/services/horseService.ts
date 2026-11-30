import { registHorseApi, fetchHorsesApi, checkHorseNameExistsApi } from '../api/horseApi'
import type { RegistHorseRequest, Horse, HorseApiResponse } from '../types/horse'

type SearchHorsesParams = {
  name: string
  showRetired: boolean
}

export const convertHorse = (apiHorse: HorseApiResponse): Horse => {
  return {
    id: apiHorse.id,
    name: apiHorse.name,
    sex: apiHorse.sex,
    birthDate: apiHorse.birth_date,
    trainer: apiHorse.trainer,
    breeder: apiHorse.breeder,
    sire: apiHorse.sire,
    dam: apiHorse.dam,
    bloodmareSire: apiHorse.bloodmare_sire,
    trainingCenterId: apiHorse.training_center_id,
    delFlg: apiHorse.del_flg === 1,
    trainingCenterName: apiHorse.training_center_name,
    nextRaceId: apiHorse.next_race_id,
    nextRaceName: apiHorse.next_race_name,
    nextRaceDate: apiHorse.next_race_date,
  }
}

export const searchHorses = async ({
  name,
  showRetired,
}: SearchHorsesParams): Promise<Horse[]> => {
  const apiHorses = await fetchHorsesApi({ name, showRetired })
  return apiHorses.map(convertHorse)
}

export const registHorse = async (payload: RegistHorseRequest): Promise<void> => {
  await registHorseApi(payload)
}

export const checkHorseNameExists = async (name: string): Promise<boolean> => {
  return checkHorseNameExistsApi(name)
}