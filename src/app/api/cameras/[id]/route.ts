import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteCamera, getCameraById, sanitizeCardStyle, updateCamera } from "@/lib/repository";
import { slugify } from "@/lib/utils";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const camera = await getCameraById(id);
    if (!camera) {
      return NextResponse.json({ error: "Camera not found" }, { status: 404 });
    }
    return NextResponse.json({ camera });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch camera" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();

    const patch: Record<string, unknown> = {};
    if (body.name !== undefined) patch.name = String(body.name).trim();
    if (body.slug !== undefined) patch.slug = slugify(String(body.slug));
    if (body.description !== undefined) patch.description = String(body.description).trim();
    if (body.image_url !== undefined) patch.image_url = String(body.image_url).trim();
    if (Array.isArray(body.badges)) patch.badges = body.badges;
    if (body.price_1_2_days !== undefined) patch.price_1_2_days = Number(body.price_1_2_days);
    if (body.price_3_4_days !== undefined) patch.price_3_4_days = Number(body.price_3_4_days);
    if (body.price_custom_days !== undefined) patch.price_custom_days = Number(body.price_custom_days);
    if (body.layout_slot !== undefined) patch.layout_slot = body.layout_slot;
    if (body.card_style !== undefined) patch.card_style = sanitizeCardStyle(body.card_style);
    if (body.is_active !== undefined) patch.is_active = Boolean(body.is_active);
    if (body.sort_order !== undefined) patch.sort_order = Number(body.sort_order);

    const updated = await updateCamera(id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Camera not found" }, { status: 404 });
    }
    return NextResponse.json({ camera: updated });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update camera" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const deleted = await deleteCamera(id);
    if (!deleted) {
      return NextResponse.json({ error: "Camera not found" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete camera" },
      { status: 500 }
    );
  }
}
