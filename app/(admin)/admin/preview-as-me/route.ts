import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/server/auth-admin";
import { createSession } from "@/lib/server/session";

// Lets an admin see the public pages as a logged-in reader (personalised
// frontpage, toggles instead of the signup form) without needing a KD Drupal
// magic link. Deliberately limited to the admin's OWN e-mail — never an
// arbitrary one — so it can't be used to view or change someone else's
// subscriptions. POST only (a plain form), and the Origin must match: the
// NextAuth cookie is SameSite=Lax, so a cross-site POST wouldn't carry it
// anyway, the Origin check just makes that explicit. proxy.ts gates /admin/*
// too, but this re-checks the session itself.
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  await createSession({ email, originLink: "/admin", originLabel: "Tilbage til admin" });
  return NextResponse.redirect(new URL("/", request.url), 303);
}
