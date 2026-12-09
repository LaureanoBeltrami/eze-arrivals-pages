import type { Flight } from "../../types/flights";
import { displayedFlightTime, time } from "../../lib/flightTime";
import CountryFlag from "./CountryFlag";
import AirlineLogo from "./AirlineLogo";
import FlightStatusBadge from "./FlightStatusBadge";
import { Radar } from "lucide-react";
import { flightAwareTrackingUrl } from "../../lib/flightTracking";
export default function FlightRow({
    flight: f,
}: {
    flight: Flight;
}) {
    const departure = !!f.scheduled_departure;
    const terminal = f.terminal?.trim().toUpperCase() ?? "—";
    const city = departure ? f.destination_city : f.origin_city;
    const previousEstimate = departure ? f.previous_estimated_departure : f.previous_estimated_arrival;
    const trackingUrl = flightAwareTrackingUrl(f.aircraft_registration);
    const registration = f.aircraft_registration?.trim().toUpperCase() || null;

    return (
        <tr>
            <td className="effective-time">
                {time(displayedFlightTime(f))}
            </td>
            <td>
                <div className="flight-identity">
                    <AirlineLogo flight={f} />
                    <strong>{f.flight_number}</strong>
                    {trackingUrl ? (
                        <a
                            className="flight-tracking-link"
                            href={trackingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Seguir matrícula ${registration} en FlightAware`}
                            title={`Seguir en FlightAware — matrícula ${registration}`}
                        >
                            <Radar aria-hidden="true" />
                        </a>
                    ) : (
                        <span
                            className="flight-tracking-link is-disabled"
                            aria-label="Seguimiento no disponible: falta matrícula"
                            title="Seguimiento no disponible: falta matrícula"
                        >
                            <Radar aria-hidden="true" />
                        </span>
                    )}
                </div>
            </td>
            <td className="airline-name">{f.airline_name ?? "—"}</td>
            <td>
                <div className="flight-origin">
                    <CountryFlag
                        code={departure ? f.destination_country_code ?? "" : f.origin_country_code}
                        country={departure ? f.destination_country ?? null : f.origin_country}
                    />
                    <strong>{(departure ? f.destination_airport_iata : f.origin_airport_iata) ?? "—"}</strong>
                    {city && (
                        <span className="origin-city">{city}</span>
                    )}
                </div>
            </td>
            <td className="schedule-time">{time(departure ? f.scheduled_departure ?? null : f.scheduled_arrival)}</td>
            <td
                className="estimate-time"
                title={
                    previousEstimate
                        ? `${departure ? "ETD" : "ETA"} anterior: ${time(previousEstimate)}`
                        : undefined
                }
            >
                {time(departure ? f.estimated_departure ?? null : f.estimated_arrival)}
            </td>
            <td className="terminal-cell">
                {departure && terminal === "FBO" ? <span className="terminal-fbo">FBO</span> : terminal}
            </td>
            <td className="stand-cell">{f.stand?.trim() || "—"}</td>
            <td className="pax-cell" title="Pasajeros informados por TAMS">
                {f.tams_sap_pax ?? "—"}
            </td>
            <td>
                <FlightStatusBadge
                    status={f.status}
                    providerStatus={f.provider_status}
                />
            </td>
        </tr>
    );
}
