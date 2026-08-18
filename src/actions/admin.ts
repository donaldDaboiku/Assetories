"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSuperAdmin } from "@/lib/session";
import { addMonth } from "@/lib/subscription";
import { REGISTERS, type RegisterId } from "@/lib/registers";

export async function createClientAction(formData: FormData) {
  await requireSuperAdmin();
  const name = String(formData.get("name") || "").trim();
  const industry = String(formData.get("industry") || "").trim();
  const registerType = String(formData.get("registerType") || "it") as RegisterId;
  const planId = String(formData.get("planId") || "");
  const adminName = String(formData.get("adminName") || "").trim();
  const adminEmail = String(formData.get("adminEmail") || "").trim().toLowerCase();
  const adminPassword = String(formData.get("adminPassword") || "");
  if (!name || !adminEmail || !adminPassword || !planId) return;
  const prefix = REGISTERS[registerType]?.prefix || "IT";
  const org = await prisma.organization.create({
    data: { name, industry, registerType, prefix },
  });
  await prisma.user.create({
    data: {
      name: adminName || name + " Admin",
      email: adminEmail,
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: "ORG_ADMIN",
      organizationId: org.id,
    },
  });
  const start = new Date();
  await prisma.subscription.create({
    data: {
      organizationId: org.id,
      planId,
      status: "ACTIVE",
      currentPeriodStart: start,
      currentPeriodEnd: addMonth(start),
    },
  });
  revalidatePath("/admin");
}

export async function renewSubscriptionAction(formData: FormData) {
  await requireSuperAdmin();
  const id = String(formData.get("subscriptionId") || "");
  const sub = await prisma.subscription.findUnique({ where: { id } });
  if (!sub) return;
  const base = sub.currentPeriodEnd > new Date() ? sub.currentPeriodEnd : new Date();
  await prisma.subscription.update({
    where: { id },
    data: {
      status: "ACTIVE",
      currentPeriodStart: base,
      currentPeriodEnd: addMonth(base),
    },
  });
  revalidatePath("/admin");
}

export async function changePlanAction(formData: FormData) {
  await requireSuperAdmin();
  const id = String(formData.get("subscriptionId") || "");
  const planId = String(formData.get("planId") || "");
  if (!id || !planId) return;
  await prisma.subscription.update({ where: { id }, data: { planId } });
  revalidatePath("/admin");
}

export async function setSubscriptionStatusAction(formData: FormData) {
  await requireSuperAdmin();
  const id = String(formData.get("subscriptionId") || "");
  const status = String(formData.get("status") || "");
  if (!["ACTIVE", "PAST_DUE", "CANCELED", "TRIALING"].includes(status)) return;
  await prisma.subscription.update({ where: { id }, data: { status } });
  revalidatePath("/admin");
}

export async function saveLeadAction(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const org = String(formData.get("org") || "").trim();
  const module = String(formData.get("module") || "").trim();
  const notes = String(formData.get("notes") || "").trim();
  if (!name || !email || !org) return;
  await prisma.lead.create({ data: { name, email, org, module, notes } });
}
