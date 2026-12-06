import { HomeShowcase } from "@/components/home-showcase";
import { listCameras } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cameras = await listCameras(false);
  return <HomeShowcase cameras={cameras} />;
}
