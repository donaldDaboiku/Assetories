"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireOrg } from "@/lib/session";
import { catalog } from "@/lib/registers";
import { isSubscriptionActive } from "@/lib/subscription";

async function orgContext() {
  const session = await requireOrg();
  const org = await prisma.organization.findUnique({
    where: { id: session.orgId },
    include: { subscription: { include: { plan: true } }, _count: { select: { assets: true } } },
  });
  if (!org) throw new Error("Organisation missing");
  if (!isSubscriptionActive(org.subscription)) throw new Error("Subscription inactive");
  return { session, org };
}

function nextTag(prefix: string, start: number, padding: number, tags: string[]) {
  const nums = tags.map((t) => {
    const m = t.match(/(\d+)$/);
    return m ? parseInt(m[1], 10) : 0;
  });
  const max = nums.length ? Math.max(...nums) : start - 1;
  const n = Math.max(max + 1, start);
  return `${prefix.replace(/-+$/, "")}-${String(n).padStart(padding, "0")}`;
}

async function log(orgId: string, action: string, asset: { serial: string; assetTag: string; name: string; assignedTo?: string }, extra: { from?: string; to?: string } = {}) {
  await prisma.activity.create({
    data: {
      organizationId: orgId,
      action,
      serial: asset.serial,
      assetTag: asset.assetTag,
      name: asset.name,
      assignedTo: extra.to || asset.assignedTo || "",
      fromUser: extra.from || "",
      toUser: extra.to || "",
    },
  });
}

export async function createAssetAction(formData: FormData) {
  const { org } = await orgContext();
  if (org.subscription?.plan.maxAssets && org._count.assets >= org.subscription.plan.maxAssets) {
    throw new Error("Plan asset limit reached");
  }
  const name = String(formData.get("name") || "").trim();
  const serial = String(formData.get("serial") || "").trim();
  if (!name || !serial) return;
  const tags = (await prisma.asset.findMany({ where: { organizationId: org.id }, select: { assetTag: true } })).map((a) => a.assetTag);
  await prisma.asset.create({
    data: {
      organizationId: org.id,
      name,
      serial,
      type: String(formData.get("type") || ""),
      subsidiary: String(formData.get("subsidiary") || ""),
      purchaseDate: String(formData.get("purchaseDate") || ""),
      ram: String(formData.get("ram") || ""),
      rom: String(formData.get("rom") || ""),
      os: String(formData.get("os") || ""),
      processor: String(formData.get("processor") || ""),
      generation: String(formData.get("generation") || ""),
      notes: String(formData.get("notes") || ""),
      status: "Available",
      assetTag: nextTag(org.prefix, org.tagStart, org.tagPadding, tags),
    },
  });
  const created = await prisma.asset.findFirst({ where: { organizationId: org.id, serial } });
  if (created) await log(org.id, "Registered", created);
  revalidatePath("/app");
}

export async function assignAssetAction(formData: FormData) {
  const { org } = await orgContext();
  const id = String(formData.get("id") || "");
  const user = String(formData.get("user") || "").trim();
  const department = String(formData.get("department") || "").trim();
  const asset = await prisma.asset.findFirst({ where: { id, organizationId: org.id } });
  if (!asset || asset.status !== "Available" || !user) return;
  await prisma.asset.update({
    where: { id },
    data: { status: "Assigned", assignedTo: user, department },
  });
  await log(org.id, "Assigned", { ...asset, assignedTo: user }, { to: user });
  revalidatePath("/app");
}

export async function reassignAssetAction(formData: FormData) {
  const { org } = await orgContext();
  const id = String(formData.get("id") || "");
  const user = String(formData.get("user") || "").trim();
  const department = String(formData.get("department") || "").trim();
  const asset = await prisma.asset.findFirst({ where: { id, organizationId: org.id } });
  if (!asset || asset.status !== "Assigned" || !user) return;
  await prisma.asset.update({
    where: { id },
    data: { assignedTo: user, department: department || asset.department },
  });
  await log(org.id, "Reassigned", asset, { from: asset.assignedTo, to: user });
  revalidatePath("/app");
}

export async function markFaultyAction(formData: FormData) {
  const { org } = await orgContext();
  const id = String(formData.get("id") || "");
  const notes = String(formData.get("notes") || "").trim();
  const asset = await prisma.asset.findFirst({ where: { id, organizationId: org.id } });
  if (!asset) return;
  await prisma.asset.update({
    where: { id },
    data: { status: "Faulty", notes: [asset.notes, notes].filter(Boolean).join("\n") },
  });
  await log(org.id, "Faulty", asset);
  revalidatePath("/app");
}

export async function resolveFaultAction(formData: FormData) {
  const { org } = await orgContext();
  const id = String(formData.get("id") || "");
  const asset = await prisma.asset.findFirst({ where: { id, organizationId: org.id } });
  if (!asset || asset.status !== "Faulty") return;
  const status = asset.assignedTo ? "Assigned" : "Available";
  await prisma.asset.update({ where: { id }, data: { status } });
  await log(org.id, "Faulty Resolved", asset);
  revalidatePath("/app");
}

export async function returnAssetAction(formData: FormData) {
  const { org } = await orgContext();
  const id = String(formData.get("id") || "");
  const asset = await prisma.asset.findFirst({ where: { id, organizationId: org.id } });
  if (!asset) return;
  await prisma.asset.update({
    where: { id },
    data: { status: "Available", assignedTo: "", department: "" },
  });
  await log(org.id, "Returned", asset, { from: asset.assignedTo });
  revalidatePath("/app");
}

export async function saveOrgSettingsAction(formData: FormData) {
  const { org } = await orgContext();
  const registerType = String(formData.get("registerType") || org.registerType);
  const customName = String(formData.get("customName") || "");
  const prefix = String(formData.get("prefix") || catalog(registerType).prefix).replace(/-+$/, "");
  await prisma.organization.update({
    where: { id: org.id },
    data: {
      registerType,
      customName,
      prefix,
      tagStart: Number(formData.get("tagStart") || org.tagStart) || 1,
      tagPadding: Number(formData.get("tagPadding") || org.tagPadding) || 4,
    },
  });
  revalidatePath("/app");
}
