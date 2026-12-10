import { NextRequest, NextResponse } from "next/server";
import { clearPendingGoogleCookie, clearSessionCookie, getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  await clearSessionCookie();
  await clearPendingGoogleCookie();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
  return NextResponse.redirect(new URL("/", baseUrl));
}

export async function POST() {
  await clearSessionCookie();
  await clearPendingGoogleCookie();
  return NextResponse.json({ success: true });
}
