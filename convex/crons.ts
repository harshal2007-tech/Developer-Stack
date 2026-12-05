import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Keeps GitHub repository statistics current. Each run refreshes the least
// recently checked repositories (see repos.refresh for rate-limit handling).
crons.interval("refresh GitHub repository snapshots", { hours: 1 }, internal.repos.refresh, {});

export default crons;
