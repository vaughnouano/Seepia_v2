import { BookingFormView } from "@/components/booking-form-view";
import { listCameras } from "@/lib/repository";
import type { DurationTier } from "@/types/seepia";

export const dynamic = "force-dynamic";

export default async function FormPage({
  searchParams,
}: {
  searchParams: Promise<{ camera?: string; tier?: string; dates?: string }>;
}) {
  const [{ camera, tier, dates }, cameras] = await Promise.all([
    searchParams,
    listCameras(false),
  ]);

  const parsedTier: DurationTier =
    tier === "3-4" || tier === "custom" ? tier : "1-2";
  const parsedDates = dates
    ? dates
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : undefined;

  return (
    <BookingFormView
      cameras={cameras}
      initialCameraSlug={camera}
      initialTier={parsedTier}
      initialDates={parsedDates}
    />
  );
}
