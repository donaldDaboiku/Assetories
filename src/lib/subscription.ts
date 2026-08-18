export type SubRecord = {
  status: string;
  currentPeriodEnd: Date;
};

export function addMonth(from: Date) {
  const next = new Date(from);
  next.setMonth(next.getMonth() + 1);
  return next;
}

export function isSubscriptionActive(sub: SubRecord | null | undefined, now = new Date()) {
  if (!sub) return false;
  if (sub.status === "CANCELED" || sub.status === "PAST_DUE") return false;
  return sub.currentPeriodEnd.getTime() >= now.getTime();
}

export function daysLeft(sub: SubRecord | null | undefined, now = new Date()) {
  if (!sub) return 0;
  return Math.ceil((sub.currentPeriodEnd.getTime() - now.getTime()) / 86400000);
}
