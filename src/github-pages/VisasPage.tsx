import { CalendarDays, Check, Info, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import AirportHeader from "../Components/Flights/AirportHeader";
import { publicAsset } from "../lib/publicAsset";
import { visaFlagUrl } from "../lib/visaFlags";

type Visa = { observations: string; observationIds: string[]; country: string; code: string; capital: string; tourist: string; diplomatic: string; official: string; continent: string; nationality: string };
type VisaSource = { source: string; sourcePages: number; visas: Visa[]; observations: Record<string, string> };

const compact = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function VisasPage({ now, onBack, backLabel = "Arribos" }: { now: number; onBack: () => void; backLabel?: string }) {
    const [data, setData] = useState<VisaSource | null>(null);
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState<Visa | null>(null);
    const [noticeAccepted, setNoticeAccepted] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);
    const noticeRef = useRef<HTMLDialogElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    useEffect(() => { noticeRef.current?.showModal(); }, []);
    const sourceDate = data?.source.match(/\b\d{2}\/\d{2}\/\d{4}\b/)?.[0];
    const acceptNotice = () => {
        noticeRef.current?.close();
        setNoticeAccepted(true);
        searchRef.current?.focus();
    };
    useEffect(() => { void fetch(publicAsset("data/visas.json")).then((r) => r.ok ? r.json() : Promise.reject()).then(setData).catch(() => setLoadFailed(true)); }, []);
    const visas = useMemo(() => (data?.visas ?? []).filter((visa) => compact(`${visa.country} ${visa.nationality} ${visa.code}`).includes(compact(search))).sort((a, b) => a.country.localeCompare(b.country, "es")), [data, search]);
    return <div className="fids-page visas-page">
        <AirportHeader now={now} title="VISAS" subtitle="RÉGIMEN MIGRATORIO" />
        <main className="fids-main">
            <section className="arrivals-board" aria-label="Listado de países y régimen de visas">
                <div className="board-controls visa-controls">
                    <div className="visa-heading"><h2>LISTADO DE PAÍSES Y RÉGIMEN DE VISAS</h2><p>{data?.source ?? "Cargando fuente oficial…"}</p><p role="note">Referencia documental del 19/03/2026. Antes de tomar decisiones migratorias, corroborar vigencia y excepciones en los sistemas y normativa oficiales.</p></div>
                    <label className="flight-search"><Search size={20} aria-hidden="true" /><input ref={searchRef} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar país, nacionalidad o código" aria-label="Buscar país, nacionalidad o código" />{search && <button onClick={() => setSearch("")} aria-label="Limpiar búsqueda"><X size={18} /></button>}</label>
                    <button className="visa-back" onClick={onBack}>{backLabel}</button>
                </div>
                <div className="table-scroll" tabIndex={0}>
                    <table className="fids-table visas-table"><thead><tr><th>PAÍS</th><th>CÓD.</th><th>CAPITAL</th><th>TA.</th><th>DIP.</th><th>OF.</th><th>CONTINENTE</th><th>NACIONALIDAD</th><th>OBS.</th></tr></thead><tbody>
                        {visas.map((visa) => <tr key={`${visa.code}-${visa.country}`}><td><button className="visa-country" onClick={() => setSelected(visa)}>{visa.code && visaFlagUrl(visa.code) ? <img className="visa-flag" src={visaFlagUrl(visa.code)!} width="24" height="18" alt="" /> : <span className="visa-flag-placeholder" aria-hidden="true">-</span>}<strong>{visa.country}</strong></button></td><td>{visa.code || "-"}</td><td>{visa.capital || "-"}</td><td>{visa.tourist || "-"}</td><td>{visa.diplomatic || "-"}</td><td>{visa.official || "-"}</td><td>{visa.continent || "-"}</td><td>{visa.nationality || "-"}</td><td>{visa.observations ? <button className="observation-link" onClick={() => setSelected(visa)}>{visa.observations}</button> : "-"}</td></tr>)}
                    </tbody></table>
                </div>
                <div className="board-summary"><span><strong>{String(visas.length).padStart(3, "0")}</strong> países</span><span>Fuente: DNM · Documento de {data?.sourcePages ?? 37} páginas</span></div>
            </section>
        </main>
        {!noticeAccepted && <dialog ref={noticeRef} className="visa-disclaimer" aria-labelledby="visa-notice-title" aria-describedby="visa-notice-description" onCancel={(event) => event.preventDefault()}>
            <div className="visa-disclaimer-icon" aria-hidden="true"><Info size={32} strokeWidth={1.8} /></div>
            <p className="visa-disclaimer-eyebrow">Consulta de visas</p>
            <h2 id="visa-notice-title">Aviso importante</h2>
            <div id="visa-notice-description" className="visa-disclaimer-body">
                <p className="visa-disclaimer-official">Esta no es una página oficial.</p>
                <div className="visa-disclaimer-date" aria-live="polite">
                    <CalendarDays size={20} aria-hidden="true" />
                    <span>{sourceDate ? <>Listado actualizado al <strong>{sourceDate}</strong></> : loadFailed || data ? "No se pudo verificar la fecha del listado." : "Cargando la fecha del listado…"}</span>
                </div>
                <p className="visa-disclaimer-guidance">Ante cualquier duda, verificá la información con un supervisor a cargo.</p>
            </div>
            <button className="visa-disclaimer-accept" autoFocus onClick={acceptNotice}><Check size={23} aria-hidden="true" />Aceptar</button>
        </dialog>}
        {selected && <div className="visa-modal-backdrop" role="presentation" onMouseDown={() => setSelected(null)}><section className="visa-modal" role="dialog" aria-modal="true" aria-labelledby="visa-title" onMouseDown={(event) => event.stopPropagation()}><button className="visa-close" onClick={() => setSelected(null)} aria-label="Cerrar"><X /></button><p className="visa-kicker">{selected.code} · {selected.nationality}</p><h2 id="visa-title">{selected.country}</h2><dl><div><dt>Capital</dt><dd>{selected.capital || "-"}</dd></div><div><dt>Turista</dt><dd>{selected.tourist || "-"}</dd></div><div><dt>Diplomático</dt><dd>{selected.diplomatic || "-"}</dd></div><div><dt>Oficial</dt><dd>{selected.official || "-"}</dd></div></dl>{selected.observationIds.length > 0 && <div className="visa-notes"><h3>Observaciones</h3>{selected.observationIds.map((id) => data?.observations[id] && <article key={id}><h4>{id}</h4>{data.observations[id].split("\n\n").map((paragraph, index) => <p key={index}>{paragraph}</p>)}</article>)}</div>}</section></div>}
    </div>;
}
