import { readSnapshot } from "../lib/read-snapshot.mjs";

export default () => readSnapshot("eze-departures", ["NTP", "FBO"]);
