import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, setAdminSessionCookie } from "@/lib/auth";
import { authenticateAdmin, getStorageMode } from "@/lib/repository";

export async function GET() {
  const session = await getAdminSession();
  return NextResponse.json({
    authenticated: Boolean(session),
    admin: session,
    mode: getStorageMode(),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();

    if (!name || !email) {
      return NextResponse.json(
        { error: "Please enter both your Name and Email Address." },
        { status: 400 }
      );
    }

    const admin = await authenticateAdmin(name, email);
    if (!admin) {
      return NextResponse.json(
        {
          error:
            "Admin email not found. Use the seeded account (admin@seepia.com) or add your email to the Supabase admins table.",
        },
        { status: 401 }
      );
    }

    await setAdminSessionCookie({
      id: admin.id,
      name: name || admin.name,
      email: admin.email,
    });

    return NextResponse.json({ admin: { id: admin.id, name, email: admin.email } });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Login failed" },
      { status: 500 }
    );
  }
}
