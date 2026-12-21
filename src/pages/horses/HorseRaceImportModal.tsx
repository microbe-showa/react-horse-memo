import { useState } from "react";
import type { ChangeEvent } from "react";
import { importRaceHtmlFile, type ImportedRace } from "../../utils/raceImportUtils";
import { fetchHorsesByNames, fetchUpcomingRaces, bulkRegisterRaceEntries } from "../../api/raceApi";
import type { UpcomingRace, HorseBulkSearchResponse } from "../../types/race";
import "./HorseRaceImportModal.scss";

type Props = { onClose: () => void; onRegistered: () => Promise<void> };
export function HorseRaceImportModal({ onClose, onRegistered }: Props) {
    const [race, setRace] = useState<ImportedRace | null>(null);
    const [matches, setMatches] = useState<HorseBulkSearchResponse[]>([]);
    const [races, setRaces] = useState<UpcomingRace[]>([]);
    const [raceId, setRaceId] = useState("");
    const [selected, setSelected] = useState<number[]>([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [done, setDone] = useState(false);
    const uniqueMatch = (name: string, list = matches) => {
        const found = list.filter(h => h.horseName === name);
        return found.length === 1 ? found[0] : undefined;
    };
    const load = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setBusy(true); setError(""); setMessage(""); setDone(false);
        setRace(null); setMatches([]); setSelected([]); setRaceId(""); setRaces([]);
        try {
            const parsed = await importRaceHtmlFile(file);
            const names = Array.from(new Set(parsed.horses.map(h => h.horseName)));
            const [registered, upcoming] = await Promise.all([fetchHorsesByNames(names), fetchUpcomingRaces()]);
            setRace(parsed); setMatches(registered); setRaces(upcoming);
            const ids = names.map(name => uniqueMatch(name, registered)?.horseId).filter((id): id is number => id !== undefined);
            setSelected(Array.from(new Set(ids)));
        } catch (e) { setError(e instanceof Error ? e.message : "取込に失敗しました。"); }
        finally { setBusy(false); }
    };
    const submit = async () => {
        if (busy || done || !raceId || !selected.length) return;
        const target = races.find(r => String(r.raceId) === raceId);
        if (!target || !window.confirm(`${target.raceDate} ${target.raceName} に ${selected.length}頭を登録しますか？`)) return;
        setBusy(true); setError("");
        try {
            const result = await bulkRegisterRaceEntries(Number(raceId), selected);
            setMessage(`新規登録：${result.insertedCount}頭 ／ 登録済み：${result.skippedCount}頭`);
            setDone(true);
            await onRegistered();
        } catch (e) { setError(e instanceof Error ? e.message : "登録に失敗しました。"); }
        finally { setBusy(false); }
    };
    return <div className="horse-race-import__overlay">
        <section className="horse-race-import" role="dialog" aria-modal="true" aria-label="出走予定馬一括登録">
            <h2>出走予定馬一括登録</h2>
            <label>出馬表・特別登録HTML <input type="file" accept=".html,.htm" disabled={busy} onChange={load}/></label>
            {race && <>
                <h3>{race.raceCourse}{race.raceNumber ?? ""}R {race.raceName}</h3>
                <label>登録先レース <select value={raceId} disabled={busy || done} onChange={e => setRaceId(e.target.value)}>
                    <option value="">レースを選択してください</option>
                    {races.map(r => <option key={r.raceId} value={r.raceId}>{r.raceDate} {r.raceName}</option>)}
                </select></label>
                {!races.length && <p>開催予定レースがありません。</p>}
                <p>選択中：{selected.length}頭</p>
                <table><thead><tr><th>選択</th><th>馬名</th><th>登録状況</th></tr></thead><tbody>
                {Array.from(new Set(race.horses.map(h => h.horseName))).map(name => {
                    const horse = uniqueMatch(name);
                    return <tr key={name}><td><input type="checkbox" aria-label={name} disabled={!horse || busy || done} checked={!!horse && selected.includes(horse.horseId)} onChange={e => {
                        if (!horse) return;
                        const checked = e.target.checked;
                        setSelected(prev => checked ? Array.from(new Set([...prev, horse.horseId])) : prev.filter(id => id !== horse.horseId));
                    }}/></td><td>{name}</td><td>{horse ? "DB登録済み" : matches.some(h => h.horseName === name) ? "同名馬複数・選択不可" : "DB未登録"}</td></tr>;
                })}</tbody></table>
            </>}
            {busy && <p>処理中...</p>}{error && <p role="alert" className="horse-race-import__error">{error}</p>}{message && <p role="status">{message}</p>}
            <footer><button type="button" disabled={busy || done || !raceId || !selected.length} onClick={submit}>{selected.length}頭を一括登録</button><button type="button" disabled={busy} onClick={onClose}>閉じる</button></footer>
        </section>
    </div>;
}
