import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const COOKIE = "assetory_session";

export type Session = {
  sub: string;
  email: string;
  name: string;
  role: string;
  orgId: string | null;
};

function secret() {
  return new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret");
}

export async function signSession(payload: Session) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}

export async function readSessionToken(token?: string | null): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return {
      sub: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name),
      role: String(payload.role),
      orgId: payload.orgId ? String(payload.orgId) : null,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  return readSessionToken(store.get(COOKIE)?.value);
}

export async function getSessionFromRequest(request: NextRequest) {
  return readSessionToken(request.cookies.get(COOKIE)?.value);
}

export async function requireSession() {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

export async function requireSuperAdmin() {
  const session = await requireSession();
  if (session.role !== "SUPER_ADMIN") throw new Error("Forbidden");
  return session;
}

export async function requireOrg() {
  const session = await requireSession();
  if (session.role === "SUPER_ADMIN" || !session.orgId) throw new Error("Forbidden");
  return session as Session & { orgId: string };
}
