import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { getAdminSession } from "@/lib/auth";
import { getStorageMode, listBookings, listCameras } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [cameras, bookings] = await Promise.all([
    listCameras(true),
    listBookings({ status: "all" }),
  ]);

  return (
    <AdminDashboard
      initialCameras={cameras}
      initialBookings={bookings}
      adminName={session.name}
      storageMode={getStorageMode()}
    />
  );
}
