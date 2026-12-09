import { PlaneLanding, PlaneTakeoff } from "lucide-react";
import { TIMEZONE, time } from "../../lib/flightTime";

export default function AirportHeader({ now, title = "ARRIBOS\nINTERNACIONALES", subtitle = "VUELOS EN TIEMPO REAL", departures = false }: { now: number; title?: string; subtitle?: string; departures?: boolean }) {
    const Plane = departures ? PlaneTakeoff : PlaneLanding;
    const date = new Intl.DateTimeFormat("es-AR", {
        timeZone: TIMEZONE,
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(now);
    return (
        <header className="fids-header">
            <div className="airport-identity">
                <div className="airport-code">
                    <Plane
                        aria-hidden="true"
                        size={40}
                        strokeWidth={1.7}
                    />
                    <strong>EZE</strong>
                </div>
                <div className="airport-name">
                    AEROPUERTO INTERNACIONAL
                    <br />
                    <strong>MINISTRO PISTARINI</strong>
                    <span>Buenos Aires, Argentina</span>
                </div>
            </div>
            <div className="board-title">
                <h1>
                    {title.split("\n").map((line, index) => <span key={line}>{index > 0 && <><br className="title-break" /> </>}{line}</span>)}
                </h1>
                <p>
                    <span className="live-dot" /> {subtitle}{" "}
                    <span className="title-separator">·</span>{" "}
                    <strong>{departures ? "NUEVA TERMINAL DE PARTIDAS Y FBO" : "TERMINAL A"}</strong>
                </p>
            </div>
            <div className="airport-clock">
                <p className="clock-date">
                    {date.charAt(0).toUpperCase() + date.slice(1)}
                </p>
                <time
                    aria-label="Hora de Buenos Aires"
                    dateTime={new Date(now).toISOString()}
                >
                    {time(new Date(now).toISOString())}
                </time>
                <p>
                    UTC-3 <span>·</span> Buenos Aires
                </p>
            </div>
        </header>
    );
}
