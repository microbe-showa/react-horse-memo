export type HorseApiResponse = {
    id: number
    name: string
    sex: '牡' | '牝' | 'セ' | string | null
    age: string | null
    birth_date: string | null
    trainer: string | null
    training_center_name: '栗東' | '美浦' | ''
    training_center_id: number | null
    owner: string | null
    breeder: string | null
    sire: string | null
    dam: string | null
    bloodmare_sire: string | null
    grand_sire: string | null
    memo: string | null
    next_race_id: number | null
    next_race_name: string | null
    next_race_date: string | null
    del_flg: number | null
}

export type Horse = {
  id: number
  name: string
  sex: string | null
  birthDate: string | null
  trainer: string | null
  breeder: string | null
  sire: string | null
  dam: string | null
  bloodmareSire: string | null
  trainingCenterId: number | null
  delFlg: boolean
  trainingCenterName: string | null
  nextRaceId: number | null
  nextRaceName: string | null
  nextRaceDate: string | null
}

export type RegistHorseRequest = {
  name: string
  sex: string
  birthDate: string
  trainer: string
  trainingCenterId: number
  breeder: string
  owner: string
  sire: string
  dam: string
  bloodmareSire: string
  grandsire: string
  memo: string
}