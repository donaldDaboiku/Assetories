import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { addMonth } from "../src/lib/subscription";

const prisma = new PrismaClient();

async function main() {
  await prisma.activity.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.lead.deleteMany();

  const starter = await prisma.plan.create({
    data: {
      name: "Starter",
      slug: "starter",
      monthlyPriceNgn: 45000,
      maxAssets: 500,
      allModules: false,
      description: "One register module, up to 500 assets",
    },
  });
  const operations = await prisma.plan.create({
    data: {
      name: "Operations",
      slug: "operations",
      monthlyPriceNgn: 95000,
      maxAssets: 0,
      allModules: true,
      description: "All modules, unlimited assets",
    },
  });
  await prisma.plan.create({
    data: {
      name: "Enterprise",
      slug: "enterprise",
      monthlyPriceNgn: 0,
      maxAssets: 0,
      allModules: true,
      description: "Custom monthly fee, SLA, multi-branch",
    },
  });

  await prisma.user.create({
    data: {
      email: "admin@gitsystemng.com",
      name: "GITSYSTEMNG Super Admin",
      passwordHash: await bcrypt.hash("Assetory#Admin1", 10),
      role: "SUPER_ADMIN",
    },
  });

  const org = await prisma.organization.create({
    data: {
      name: "Demo Logistics Ltd",
      industry: "Logistics & fleet",
      registerType: "fleet",
      prefix: "FLT",
    },
  });

  await prisma.user.create({
    data: {
      email: "ops@demo.client",
      name: "Demo Client Admin",
      passwordHash: await bcrypt.hash("Demo#Client1", 10),
      role: "ORG_ADMIN",
      organizationId: org.id,
    },
  });

  const start = new Date();
  await prisma.subscription.create({
    data: {
      organizationId: org.id,
      planId: operations.id,
      status: "ACTIVE",
      currentPeriodStart: start,
      currentPeriodEnd: addMonth(start),
    },
  });

  await prisma.asset.create({
    data: {
      organizationId: org.id,
      assetTag: "FLT-0001",
      name: "Toyota Hilux",
      serial: "KJA-882-AB",
      type: "Pickup",
      status: "Assigned",
      assignedTo: "Musa Bello",
      department: "Field ops",
      ram: "Toyota",
      rom: "Hilux",
      os: "2022",
      processor: "Diesel",
    },
  });

  console.log("Seeded super admin admin@gitsystemng.com / Assetory#Admin1");
  console.log("Seeded client ops@demo.client / Demo#Client1");
  console.log("Starter plan id", starter.id);
}

main()
  .finally(() => prisma.$disconnect());
