import { PlaneLanding, PlaneTakeoff, CheckCheck } from "lucide-react";
export default function ArrivalsStats({
    upcoming,
    landed,
    departures = false,
}: {
    upcoming: number;
    landed: number;
    departures?: boolean;
}) {
    const Plane = departures ? PlaneTakeoff : PlaneLanding;
    const upcomingLabel = departures ? "Próximos a despegar" : "Próximos a aterrizar";
    const completedLabel = departures ? "Despegados" : "Aterrizados";
    return (
        <section className="arrivals-stats" aria-label="Resumen de operaciones">
            <article
                className="stat-card stat-upcoming"
                aria-label={upcomingLabel}
            >
                <div className="stat-icon">
                    <Plane
                        size={34}
                        strokeWidth={1.6}
                        aria-hidden="true"
                    />
                </div>
                <div className="stat-copy">
                    <h2>{upcomingLabel.toUpperCase()}</h2>
                    <p>en la próxima hora</p>
                </div>
                <strong className="stat-value">
                    {String(upcoming).padStart(2, "0")}
                </strong>
            </article>
            <article className="stat-card stat-landed" aria-label={completedLabel}>
                <div className="stat-icon">
                    <Plane
                        size={32}
                        strokeWidth={1.6}
                        aria-hidden="true"
                    />
                    <CheckCheck size={16} aria-hidden="true" />
                </div>
                <div className="stat-copy">
                    <h2>{completedLabel.toUpperCase()}</h2>
                    <p>en la última hora</p>
                </div>
                <strong className="stat-value">
                    {String(landed).padStart(2, "0")}
                </strong>
            </article>
        </section>
    );
}
