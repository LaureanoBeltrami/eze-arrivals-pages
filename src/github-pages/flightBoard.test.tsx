// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
});

it("switches to international NTP and FBO departures, searches by destination, and returns to arrivals", async () => {
    vi.stubEnv("VITE_ARRIVALS_JSON_URL", "/arrivals.json");
    vi.stubEnv("VITE_DEPARTURES_JSON_URL", "/departures.json");
    const scheduled = new Date(Date.now() + 5 * 60_000).toISOString();
    const arrival = {
        id: "arrival",
        flight_number: "AR101",
        origin_airport_iata: "MAD",
        origin_country_code: "ES",
        scheduled_arrival: scheduled,
        terminal: "A",
    };
    const departure = {
        id: "departure",
        flight_number: "CM456",
        destination_airport_iata: "PTY",
        destination_city: "Panamá",
        destination_country_code: "PA",
        scheduled_departure: scheduled,
        terminal: " ntp ",
        international: true,
    };
    vi.stubGlobal("fetch", vi.fn(async (url: URL) => ({
        ok: true,
        json: async () => ({
            schemaVersion: 1,
            lastSuccessfulSyncAt: new Date().toISOString(),
            flights: url.pathname === "/departures.json"
                ? [
                    departure,
                    { ...departure, id: "fbo", flight_number: "LV456", terminal: " fbo " },
                    { ...departure, id: "other-terminal", flight_number: "CM789", terminal: "A" },
                    { ...departure, id: "domestic", flight_number: "CM987", terminal: "FBO", international: false },
                ]
                : [arrival],
        }),
    })));

    const { default: FlightBoard } = await import("./GitHubPagesArrivals");
    const user = userEvent.setup();
    render(<FlightBoard />);

    expect(await screen.findByText("AR101")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Salidas" }));
    expect(await screen.findByText("CM456")).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "DESTINO" })).toBeTruthy();
    expect(screen.getByText("NUEVA TERMINAL DE PARTIDAS Y FBO")).toBeTruthy();
    expect(within(screen.getByRole("article", { name: "Próximos a despegar" })).getByText("02")).toBeTruthy();
    const fboRow = screen.getByRole("row", { name: /LV456/ });
    expect(within(fboRow).getByRole("cell", { name: "FBO" })).toBeTruthy();
    expect(screen.queryByText("CM789")).toBeNull();
    expect(screen.queryByText("CM987")).toBeNull();
    expect(screen.queryByText("AR101")).toBeNull();

    await user.type(screen.getByRole("textbox", { name: "Buscar vuelo, aerolínea o destino" }), "panama");
    expect(screen.getByText("CM456")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Arribos" }));
    expect(await screen.findByText("AR101")).toBeTruthy();
});
