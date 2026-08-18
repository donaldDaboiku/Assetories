import assert from "node:assert/strict";
import { addMonth, isSubscriptionActive } from "../src/lib/subscription";

const now = new Date("2026-08-18T00:00:00Z");
assert.equal(isSubscriptionActive(null, now), false);
assert.equal(isSubscriptionActive({ status: "ACTIVE", currentPeriodEnd: new Date("2026-09-18T00:00:00Z") }, now), true);
assert.equal(isSubscriptionActive({ status: "ACTIVE", currentPeriodEnd: new Date("2026-08-01T00:00:00Z") }, now), false);
assert.equal(isSubscriptionActive({ status: "CANCELED", currentPeriodEnd: new Date("2026-09-18T00:00:00Z") }, now), false);
const next = addMonth(now);
assert.equal(next.getUTCMonth(), 8);
console.log("subscription checks passed");
