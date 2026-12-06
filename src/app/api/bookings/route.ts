import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createBooking, getStorageMode, listBookings } from "@/lib/repository";
import type { BookingStatus } from "@/types/seepia";

export async function GET(request: NextRequest) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sp = request.nextUrl.searchParams;
    const cameraId = sp.get("cameraId") || undefined;
    const status = (sp.get("status") as BookingStatus | "all" | null) || "all";
    const date = sp.get("date") || undefined;
    const search = sp.get("search") || undefined;

    const bookings = await listBookings({ cameraId, status, date, search });
    return NextResponse.json({ bookings, mode: getStorageMode() });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load bookings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.camera_id) {
      return NextResponse.json({ error: "Camera selection is required" }, { status: 400 });
    }
    if (!Array.isArray(body.rental_dates) || body.rental_dates.length === 0) {
      return NextResponse.json({ error: "At least one rental date is required" }, { status: 400 });
    }
    if (!String(body.full_name || "").trim()) {
      return NextResponse.json({ error: "Full name is required" }, { status: 400 });
    }

    // Only allow non-pending initial status if an authenticated admin creates it
    const session = await getAdminSession();
    const rentalDates = body.rental_dates.map(String);

    if (!session) {
      if (!body.agreed_terms) {
        return NextResponse.json(
          { error: "You must read and agree to the Terms & Conditions before submitting." },
          { status: 400 }
        );
      }
      const now = new Date();
      const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
        now.getDate()
      ).padStart(2, "0")}`;
      if (rentalDates.some((d: string) => d < todayIso)) {
        return NextResponse.json(
          { error: "Past dates cannot be booked." },
          { status: 400 }
        );
      }
    }

    const initialStatus: BookingStatus =
      session && ["pending", "approved", "done", "rejected"].includes(body.status)
        ? body.status
        : "pending";

    const booking = await createBooking({
      camera_id: String(body.camera_id),
      status: initialStatus,
      rental_dates: rentalDates,
      duration_tier: body.duration_tier || "1-2",
      price_per_day: Number(body.price_per_day) || 500,
      total_price:
        Number(body.total_price) ||
        (Number(body.price_per_day) || 500) * body.rental_dates.length,
      full_name: String(body.full_name),
      date_of_birth: String(body.date_of_birth || ""),
      age: Number(body.age) || 18,
      contact_no: String(body.contact_no || ""),
      email: String(body.email || ""),
      fulfillment_method: body.fulfillment_method === "pickup" ? "pickup" : "delivery",
      address: String(body.address || ""),
      preferred_delivery_time: String(body.preferred_delivery_time || ""),
      pickup_confirmed: Boolean(body.pickup_confirmed),
      return_time: String(body.return_time || ""),
      return_method:
        body.return_method === "personal_casuntingan"
          ? "personal_casuntingan"
          : "maxim_angkas",
      social_facebook: String(body.social_facebook || ""),
      social_instagram: String(body.social_instagram || ""),
      social_tiktok: String(body.social_tiktok || ""),
      renting_for: Array.isArray(body.renting_for) ? body.renting_for.map(String) : [],
      other_occasion: String(body.other_occasion || ""),
      allow_ig_share: Boolean(body.allow_ig_share),
      id_only_url: String(body.id_only_url || ""),
      selfie_with_id_url: String(body.selfie_with_id_url || ""),
      signature_url: String(body.signature_url || ""),
      agreed_terms: Boolean(body.agreed_terms),
      admin_notes: session ? String(body.admin_notes || "") : "",
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create booking" },
      { status: 500 }
    );
  }
}
