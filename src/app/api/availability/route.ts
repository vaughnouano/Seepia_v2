import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getUnavailableDatesForCamera, toggleBlockedDate } from "@/lib/repository";

export async function GET(request: NextRequest) {
  try {
    const cameraId = request.nextUrl.searchParams.get("cameraId");
    if (!cameraId) {
      return NextResponse.json({ error: "cameraId is required" }, { status: 400 });
    }
    const availability = await getUnavailableDatesForCamera(cameraId);
    return NextResponse.json(availability);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load availability" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const cameraId = String(body.cameraId || "");
    const date = String(body.date || "");
    const reason = String(body.reason || "Blocked by admin");

    if (!cameraId || !date) {
      return NextResponse.json({ error: "cameraId and date are required" }, { status: 400 });
    }

    const result = await toggleBlockedDate(cameraId, date, reason);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to toggle blocked date" },
      { status: 500 }
    );
  }
}
