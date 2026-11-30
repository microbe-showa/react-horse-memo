import type { RegistHorseRequest, HorseApiResponse } from '../types/horse'

const HORSES_API_PATH = '/api/horses'

type SearchHorseParams = {
    name: string
    showRetired: boolean
}

export const fetchHorsesApi = async ({name, showRetired}: SearchHorseParams): Promise<HorseApiResponse[]> => {

    const trimmedName = name.trim()
    if (!trimmedName) {
        return []
    }

    const params = new URLSearchParams({
        name: trimmedName,
        showRetired: showRetired ? '1' : '0',
    })

    const response = await fetch(`${HORSES_API_PATH}?${params.toString()}`)
    if (!response.ok) {
      throw new Error("競走馬一覧の取得に失敗しました。");
    }

    return response.json() as Promise<HorseApiResponse[]>
}

export type RegistHorseResponse = {
    message: string;
    id: number;
}

export const registHorseApi = async (payload: RegistHorseRequest): Promise<RegistHorseResponse> => {
    
    const response = await fetch(HORSES_API_PATH, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
    })

    if (!response.ok) {
        throw new Error('競走馬の登録に失敗しました。')
    }

    return response.json() as Promise<RegistHorseResponse>;

}

export const checkHorseNameExistsApi = async (name: string): Promise<boolean> => {
    
    const trimmedName = name.trim()
    if (!trimmedName) {
        return false
    }

    const params = new URLSearchParams({ name: trimmedName })
    const response = await fetch(`/api/horses/exists?${params.toString()}`)

    if (!response.ok) {
        throw new Error('馬名重複チェックに失敗しました。')
    }

    const data = (await response.json()) as { exists: boolean }
    return data.exists
}