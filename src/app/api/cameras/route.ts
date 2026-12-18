import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createCamera, getStorageMode, listCameras, sanitizeCardStyle } from "@/lib/repository";
import { slugify } from "@/lib/utils";
import type { CameraBadge, CameraLayoutSlot } from "@/types/seepia";

export async function GET(request: NextRequest) {
  try {
    const includeInactive = request.nextUrl.searchParams.get("all") === "true";
    const cameras = await listCameras(includeInactive);
    return NextResponse.json({ cameras, mode: getStorageMode() });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load cameras" },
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
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Camera name is required" }, { status: 400 });
    }

    const slug = slugify(String(body.slug || name)) || `camera-${Date.now()}`;
    const badges: CameraBadge[] = Array.isArray(body.badges) ? body.badges : [];
    const layoutSlot: CameraLayoutSlot = ["featured", "left", "right", "standard"].includes(
      body.layout_slot
    )
      ? body.layout_slot
      : "standard";

    const camera = await createCamera({
      slug,
      name,
      description: String(body.description || "").trim(),
      image_url: String(body.image_url || "/equipment-mock/canon_g7x_top.png").trim(),
      badges,
      price_1_2_days: Number(body.price_1_2_days) || 500,
      price_3_4_days: Number(body.price_3_4_days) || 470,
      price_custom_days: Number(body.price_custom_days) || 450,
      layout_slot: layoutSlot,
      card_style: sanitizeCardStyle(body.card_style),
      is_active: body.is_active !== false,
      sort_order: Number(body.sort_order) || 10,
    });

    return NextResponse.json({ camera }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create camera" },
      { status: 500 }
    );
  }
}
