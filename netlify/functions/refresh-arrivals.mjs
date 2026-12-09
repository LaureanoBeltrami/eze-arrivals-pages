import { refreshSnapshot } from "../lib/refresh-snapshot.mjs";

export default () => refreshSnapshot("eze-arrivals", "A");

export const config = { schedule: "*/5 * * * *" };
