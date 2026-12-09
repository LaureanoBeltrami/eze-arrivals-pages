import type { Flight } from "../types/flights";
import {
    getRelativeTimeWindow,
    isFlightWithinRelativeWindow,
} from "./flightTime";

export const isTerminalA = (flight: Pick<Flight, "terminal">) =>
    flight.terminal?.trim().toUpperCase() === "A";

export function isBoardFlight(flight: Pick<Flight, "terminal" | "international">, departures: boolean) {
    if (!departures) return isTerminalA(flight);
    const terminal = flight.terminal?.trim().toUpperCase();
    return flight.international && (terminal === "NTP" || terminal === "FBO");
}

/** Never infer a completed arrival from an expired ETA. TAMS ATA is an actual
 * arrival timestamp, not a separately verified touchdown timestamp. */
export function arrivalsStats(flights: Flight[], now: number, departures = false) {
    const terminalFlights = flights.filter((flight) => isBoardFlight(flight, departures));
    const nextHour = getRelativeTimeWindow("+1h", now)!;
    const lastHour = getRelativeTimeWindow("-1h", now)!;
    return {
        upcoming: terminalFlights.filter(
            (flight) =>
                !["landed", "arrived", "departed", "cancelled"].includes(
                    flight.status ?? "",
                ) &&
                !flight.actual_landing_time &&
                !flight.actual_arrival_time &&
                !flight.actual_departure_time &&
                isFlightWithinRelativeWindow(flight, nextHour),
        ).length,
        landed: terminalFlights.filter((flight) => {
            if (flight.status === "cancelled") return false;
            const actual = departures
                ? flight.actual_departure_time
                : flight.actual_landing_time ?? flight.actual_arrival_time;
            if (!actual) return false;
            const instant = Date.parse(actual);
            return instant >= lastHour.start && instant <= lastHour.end;
        }).length,
    };
}

export function countryFlag(code: string): string {
    const normalized = code.trim().toUpperCase();
    return /^[A-Z]{2}$/.test(normalized)
        ? [...normalized]
              .map((char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
              .join("")
        : "";
}
