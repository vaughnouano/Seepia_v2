import { notFound, redirect } from "next/navigation";
import { ReviewBookingView } from "@/components/admin/review-booking-view";
import { getAdminSession } from "@/lib/auth";
import { getBookingById, listCameras } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function ReviewBookingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { id } = await params;
  const [booking, cameras] = await Promise.all([
    getBookingById(id),
    listCameras(true),
  ]);

  if (!booking) {
    notFound();
  }

  return <ReviewBookingView initialBooking={booking} cameras={cameras} />;
}
