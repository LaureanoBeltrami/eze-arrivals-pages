import { refreshSnapshot } from "../lib/refresh-snapshot.mjs";

export default () => refreshSnapshot("eze-departures", "P");

export const config = { schedule: "*/5 * * * *" };
