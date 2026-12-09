import { getStore } from "@netlify/blobs";
import { createTamsSnapshot } from "./tams-snapshot.mjs";

export async function refreshSnapshot(name, movement) {
    const store = getStore({ name, consistency: "strong" });
    const previous = await store.get("current", { type: "json", consistency: "strong" }) ?? {
        schemaVersion: 1, lastUpdate: null, syncFailed: false, flights: [],
    };
    const result = await createTamsSnapshot(fetch, previous, movement);
    // A failed request preserves the last valid flights and records the failure time.
    await store.setJSON("current", result.document);
    if (result.failed) throw new Error(`TAMS refresh failed: ${result.error}`);
}
