import { BookingCalendarView } from "@/components/booking-calendar-view";
import { listCameras } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ camera?: string }>;
}) {
  const [{ camera }, cameras] = await Promise.all([searchParams, listCameras(false)]);
  return <BookingCalendarView cameras={cameras} initialSlug={camera} />;
}
