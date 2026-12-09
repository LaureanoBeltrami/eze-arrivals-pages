import { getStore } from "@netlify/blobs";

export async function readSnapshot(name, terminal) {
    const snapshot = await getStore({ name, consistency: "strong" })
        .get("current", { type: "json", consistency: "strong" });
    if (!snapshot) return Response.json({ error: "La primera actualización todavía no terminó." }, { status: 503 });
    const document = terminal ? {
        ...snapshot,
        flights: snapshot.flights.filter((flight) => flight.terminal?.trim().toUpperCase() === terminal),
    } : snapshot;
    return new Response(JSON.stringify(document), {
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            // Visitors read one shared snapshot; this function never contacts TAMS.
            // The browser already checks at a five-minute cadence.  Avoid an
            // intermediary returning its previous five-minute response just
            // after the scheduled writer has stored a new snapshot.
            "Cache-Control": "no-store",
        },
    });
}
