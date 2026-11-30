import type { Horse } from '../types/horse'

export const horseMock: Horse[] = [
    {
        id: 1,
        name: 'サンプルホースA',
        sex: '牡',
        age: 4,
        trainer: '矢作',
        trainingCenter: '栗東',
        owner: 'サンプル馬主',
        breeder: 'サンプル生産者',
        sire: 'ディープインパクト',
        bloodmareSire: 'キングカメハメハ',
        grandsire: 'サンデーサイレンス',
        memo: '次走は春開催を予定',
        delFlg: false,
    },
    {
        id: 2,
        name: 'サンプルホースB',
        sex: '牝',
        age: 3,
        trainer: '国枝',
        trainingCenter: '美浦',
        owner: '別の馬主',
        breeder: '別の生産者',
        sire: 'ロードカナロア',
        bloodmareSire: 'ハーツクライ',
        grandsire: 'サンデーサイレンス',
        memo: '気性面に課題あり',
        delFlg: true,
    },
]