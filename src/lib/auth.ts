import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

export interface SessionUser {
  userId: number;
  userType: "admin" | "student" | "staff";
  schoolId: number;
  schoolName?: string;
  schoolCode?: string;
  name: string;
  identifier: string; // admin email, usnNumber, or staffNumber
  classId?: number | null;
  department?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  sessionToken: string;
}

export interface PendingGoogleProfile {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
}

const SESSION_COOKIE = "qubo_session";
const PENDING_GOOGLE_COOKIE = "qubo_google_pending";
const OAUTH_STATE_COOKIE = "qubo_oauth_state";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET || "qubo-labs-dev-fallback-secret-change-me";
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.userId !== "number" ||
      typeof payload.schoolId !== "number" ||
      (payload.userType !== "admin" &&
        payload.userType !== "student" &&
        payload.userType !== "staff")
    ) {
      return null;
    }
    return payload as unknown as SessionUser;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const token = await createSessionToken(user);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function setPendingGoogleCookie(
  profile: PendingGoogleProfile
): Promise<void> {
  const token = await new SignJWT({ ...profile })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(getJwtSecret());

  const cookieStore = await cookies();
  cookieStore.set(PENDING_GOOGLE_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 15,
  });
}

export async function getPendingGoogleCookie(): Promise<PendingGoogleProfile | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(PENDING_GOOGLE_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.email !== "string" ||
      typeof payload.googleId !== "string"
    ) {
      return null;
    }
    return payload as unknown as PendingGoogleProfile;
  } catch {
    return null;
  }
}

export async function clearPendingGoogleCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(PENDING_GOOGLE_COOKIE);
}

export async function setOAuthStateCookie(state: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });
}

export async function consumeOAuthStateCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(OAUTH_STATE_COOKIE)?.value ?? null;
  cookieStore.delete(OAUTH_STATE_COOKIE);
  return value;
}

export async function requireAdmin(): Promise<SessionUser> {
  const session = await getSession();
  if (!session || session.userType !== "admin") {
    throw new Error("UNAUTHORIZED_ADMIN");
  }
  return session;
}

export async function requireStudent(): Promise<SessionUser> {
  const session = await getSession();
  if (!session || session.userType !== "student") {
    throw new Error("UNAUTHORIZED_STUDENT");
  }
  return session;
}

export async function requireStaff(): Promise<SessionUser> {
  const session = await getSession();
  if (!session || session.userType !== "staff") {
    throw new Error("UNAUTHORIZED_STAFF");
  }
  return session;
}
