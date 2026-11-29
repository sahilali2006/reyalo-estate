import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { User } from "@/models/User";
import { connectToDatabase } from "@/lib/db";

export const SESSION_COOKIE = "reyalo_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12;

function signingKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to a random value with at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

export async function createSession(user: { id: string; role: "admin" | "employee" }) {
  const token = await new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(signingKey());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export type SessionUser = {
  id: string;
  role: "admin" | "employee";
  name: string;
  email: string;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, signingKey());
    if (!payload.sub || (payload.role !== "admin" && payload.role !== "employee")) return null;

    await connectToDatabase();
    const user = await User.findOne({ _id: payload.sub, active: true })
      .select("name email role")
      .lean();
    if (!user) return null;

    return {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch {
    return null;
  }
}

export type RoleAccess =
  | { user: SessionUser; response: null }
  | { user: null; response: Response };

export async function requireRole(role?: "admin" | "employee"): Promise<RoleAccess> {
  const user = await getSessionUser();
  if (!user) return { user: null, response: Response.json({ success: false, error: { message: "Sign in required." } }, { status: 401 }) };
  if (role && user.role !== role && user.role !== "admin") {
    return { user: null, response: Response.json({ success: false, error: { message: "You do not have permission to do this." } }, { status: 403 }) };
  }
  return { user, response: null };
}
