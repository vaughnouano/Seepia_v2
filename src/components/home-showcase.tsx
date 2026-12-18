"use client";

import Link from "next/link";
import { Heart, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Camera, CameraBadge } from "@/types/seepia";

function CameraBadgeList({ badges }: { badges: CameraBadge[] }) {
  if (!badges || badges.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 px-1">
      {badges.map((badge, idx) => {
        if (badge.variant === "hot") {
          return (
            <Badge key={`${badge.label}-${idx}`} variant="hot">
              {badge.label}
            </Badge>
          );
        }
        if (badge.variant === "dark-dot") {
          return (
            <Badge key={`${badge.label}-${idx}`} variant="darkDot">
              <span className="size-2 rounded-full bg-white inline-block" />
              {badge.label}
            </Badge>
          );
        }
        return (
          <Badge key={`${badge.label}-${idx}`} variant="soft">
            {badge.label}
          </Badge>
        );
      })}
    </div>
  );
}

function BookButton({ slug, fullMobile = true }: { slug: string; fullMobile?: boolean }) {
  return (
    <Button
      asChild
      variant="seepia"
      className={`${
        fullMobile ? "w-full md:w-auto" : "w-auto"
      } h-[56px] md:h-[48px] px-12 rounded-[8px] font-bold italic text-[24px] leading-[20px] tracking-[-0.48px] text-[#fcf0f4] gap-4`}
    >
      <Link href={`/book?camera=${encodeURIComponent(slug)}`}>
        <span>BOOK</span>
        <Heart className="size-6 stroke-[2.2]" />
      </Link>
    </Button>
  );
}

type ShowcaseRow =
  | { type: "featured"; camera: Camera }
  | { type: "pair"; cameras: Camera[] }
  | { type: "standard"; cameras: Camera[] };

function buildShowcaseRows(cameras: Camera[]): ShowcaseRow[] {
  const sorted = [...cameras].sort((a, b) => a.sort_order - b.sort_order);
  const rows: ShowcaseRow[] = [];
  let i = 0;

  while (i < sorted.length) {
    const cam = sorted[i];

    if (cam.layout_slot === "featured") {
      rows.push({ type: "featured", camera: cam });
      i += 1;
      continue;
    }

    if (cam.layout_slot === "left" || cam.layout_slot === "right") {
      const next = sorted[i + 1];
      if (next && (next.layout_slot === "left" || next.layout_slot === "right")) {
        rows.push({ type: "pair", cameras: [cam, next] });
        i += 2;
      } else {
        rows.push({ type: "pair", cameras: [cam] });
        i += 1;
      }
      continue;
    }

    const standardBatch: Camera[] = [];
    while (i < sorted.length && sorted[i].layout_slot === "standard") {
      standardBatch.push(sorted[i]);
      i += 1;
    }
    rows.push({ type: "standard", cameras: standardBatch });
  }

  return rows;
}

function FeaturedCameraCard({ camera }: { camera: Camera }) {
  const isG7xPreset = camera.image_url.includes("canon_g7x_top");
  const hasBakedShadow = camera.image_url.startsWith("/equipment-mock/");

  return (
    <section
      className={`w-full ${
        isG7xPreset ? "md:max-w-[923px] md:ml-auto" : ""
      } bg-white rounded-[32px] p-2.5 md:p-3`}
    >
      <div className="bg-[#fcf0f4] rounded-[20px] shadow-[1px_5px_0px_rgba(0,0,0,0.22)] flex flex-col md:flex-row md:h-[360px] items-center justify-end relative overflow-visible">
        {/* Camera Image */}
        <div className="relative w-full md:flex-1 flex items-center justify-center md:justify-end pt-2 md:pt-0 md:h-full overflow-visible">
          {isG7xPreset ? (
            <img
              src={camera.image_url}
              alt={camera.name}
              className="w-[92%] max-w-[360px] -mt-12 md:mt-0 md:max-w-none md:w-[620px] lg:w-[690px] md:-ml-[128px] md:mr-[-14px] -rotate-[0.13deg] object-contain pointer-events-none select-none camera-shadow-home-g7x z-10"
            />
          ) : (
            <img
              src={camera.image_url}
              alt={camera.name}
              className={`w-[84%] max-w-[320px] max-h-[220px] -mt-8 pb-4 md:pb-0 md:mt-0 md:w-[440px] lg:w-[480px] md:max-h-[300px] md:mx-auto object-contain pointer-events-none select-none z-10 ${
                hasBakedShadow ? "" : "camera-shadow-g7x"
              }`}
            />
          )}
        </div>

        {/* Frosted Details Panel */}
        <div className="w-full md:w-[320px] md:h-full shrink-0 rounded-[20px] border-[1.5px] border-[#f4d6e1] bg-gradient-to-b from-white/74 from-[18%] to-[#fcf0f4]/84 backdrop-blur-[16px] px-6 md:px-8 py-6 flex flex-col justify-between gap-6 z-20">
          <div className="border-b border-[#cdcdcd] pb-6 pt-1 md:pt-3 flex flex-col gap-4">
            <CameraBadgeList badges={camera.badges} />
            <div className="flex flex-col gap-2">
              <h2 className="font-bold italic text-[32px] md:text-[36px] leading-[38px] tracking-[-1.08px] text-[#1b1b1b]">
                {camera.name}
              </h2>
              {camera.description && (
                <p className="font-extralight italic text-[15px] md:text-[16px] leading-[18px] tracking-[0.32px] text-[#1b1b1b]">
                  {camera.description}
                </p>
              )}
            </div>
          </div>
          <div className="pb-1 md:pb-2">
            <BookButton slug={camera.slug} />
          </div>
        </div>
      </div>
    </section>
  );
}

function BentoCompactCard({
  camera,
  variant,
}: {
  camera: Camera;
  variant: "left" | "right";
}) {
  const isLeft = variant === "left";
  const isOsmoPreset = camera.image_url.includes("dji-osmo-pocket-4");
  const isFz55Preset = camera.image_url.includes("kodak-fz55-pixpro");
  const hasBakedShadow = camera.image_url.startsWith("/equipment-mock/");

  let imgClassName: string;
  if (isOsmoPreset) {
    imgClassName =
      "absolute left-1/2 -translate-x-1/2 -top-[48px] sm:-top-[58px] md:-top-[66px] w-[88%] max-w-[340px] md:w-[373px] md:max-w-full h-auto object-contain pointer-events-none select-none z-10";
  } else if (isFz55Preset) {
    imgClassName =
      "absolute left-1/2 -translate-x-1/2 -top-[30px] sm:-top-[44px] md:-top-[58px] w-[90%] max-w-[420px] md:w-[479px] md:max-w-[92%] h-auto object-contain pointer-events-none select-none z-10";
  } else if (isLeft) {
    imgClassName = `absolute left-1/2 -translate-x-1/2 -top-[32px] md:-top-[44px] w-[82%] max-w-[300px] max-h-[260px] md:max-h-[280px] object-contain pointer-events-none select-none z-10 ${
      hasBakedShadow ? "" : "camera-shadow-g7x"
    }`;
  } else {
    imgClassName = `absolute left-1/2 -translate-x-1/2 -top-[28px] md:-top-[42px] w-[84%] max-w-[380px] max-h-[250px] md:max-h-[280px] object-contain pointer-events-none select-none z-10 ${
      hasBakedShadow ? "" : "camera-shadow-g7x"
    }`;
  }

  return (
    <div
      className={`w-full ${
        isLeft ? "md:w-[397px]" : "md:w-[563px]"
      } md:h-[513px] bg-white rounded-[32px] p-2.5 md:p-3 flex flex-col`}
    >
      <div
        className={`relative bg-[#faf2f5] rounded-[20px] shadow-[3px_4px_0px_rgba(0,0,0,0.22)] flex-1 flex flex-col justify-end ${
          isLeft
            ? "pt-[170px] sm:pt-[185px] md:pt-0"
            : "pt-[145px] sm:pt-[175px] md:pt-0"
        } overflow-visible`}
      >
        <img src={camera.image_url} alt={camera.name} className={imgClassName} />
        <div
          className={`relative w-full md:min-h-[296px] rounded-[20px] border-[1.5px] border-[#f4d6e1] bg-gradient-to-b from-white/74 from-[18%] to-[#fcf0f4]/84 backdrop-blur-[18px] ${
            isLeft ? "px-6 md:px-8" : "px-6 md:px-12"
          } pt-6 pb-7 md:pb-8 flex flex-col justify-between gap-6 z-20`}
        >
          <div className="border-b border-[#fadae5] pb-6 pt-2 flex flex-col gap-4">
            <CameraBadgeList badges={camera.badges} />
            <div className="flex flex-col gap-2">
              <h2 className="font-bold italic text-[32px] md:text-[36px] leading-[1.1] tracking-[-1.08px] text-[#1b1b1b]">
                {camera.name}
              </h2>
              {camera.description && (
                <p className="font-extralight italic text-[15px] md:text-[16px] leading-[18px] tracking-[0.32px] text-[#1b1b1b]">
                  {camera.description}
                </p>
              )}
            </div>
          </div>
          <div className="pb-1">
            <BookButton slug={camera.slug} />
          </div>
        </div>
      </div>
    </div>
  );
}

function StandardCameraCard({ camera }: { camera: Camera }) {
  const hasBakedShadow = camera.image_url.startsWith("/equipment-mock/");

  return (
    <div className="w-full md:min-h-[480px] bg-white rounded-[32px] p-2.5 md:p-3 flex flex-col">
      <div className="relative bg-[#faf2f5] rounded-[20px] shadow-[3px_4px_0px_rgba(0,0,0,0.22)] flex-1 flex flex-col justify-end pt-[165px] sm:pt-[180px] overflow-visible">
        <img
          src={camera.image_url}
          alt={camera.name}
          className={`absolute left-1/2 -translate-x-1/2 -top-[28px] md:-top-[36px] w-[78%] max-w-[320px] max-h-[240px] object-contain pointer-events-none select-none z-10 ${
            hasBakedShadow ? "" : "camera-shadow-g7x"
          }`}
        />
        <div className="relative w-full md:min-h-[280px] rounded-[20px] border-[1.5px] border-[#f4d6e1] bg-gradient-to-b from-white/74 from-[18%] to-[#fcf0f4]/84 backdrop-blur-[18px] px-6 md:px-8 pt-6 pb-7 flex flex-col justify-between gap-6 z-20">
          <div className="border-b border-[#fadae5] pb-5 pt-2 flex flex-col gap-3">
            <CameraBadgeList badges={camera.badges} />
            <div className="flex flex-col gap-2">
              <h2 className="font-bold italic text-[30px] md:text-[34px] leading-[1.1] tracking-[-1px] text-[#1b1b1b]">
                {camera.name}
              </h2>
              {camera.description && (
                <p className="font-extralight italic text-[15px] leading-[18px] text-[#1b1b1b]">
                  {camera.description}
                </p>
              )}
            </div>
          </div>
          <div className="pb-1">
            <BookButton slug={camera.slug} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function HomeShowcase({ cameras }: { cameras: Camera[] }) {
  const rows = buildShowcaseRows(cameras);

  return (
    <div className="seepia-home-bg min-h-screen w-full flex flex-col items-center overflow-x-clip">
      {/* Top location bar — right-aligned on desktop ("Based in Mandaue"), centered on mobile ("Mandaue") */}
      <header className="w-full h-[90px] md:h-[100px] flex items-center justify-center md:justify-end px-6 md:px-12 pt-4 md:pt-0">
        <div className="bg-white rounded-[16px] px-3.5 py-1.5 flex items-center gap-2 shadow-[0_2px_8px_rgba(239,104,144,0.08)]">
          <MapPin className="size-[18px] text-[#ef6890] fill-[#ef6890]/20 shrink-0" />
          <p className="italic text-[16px] md:text-[20px] leading-none tracking-[-0.4px] text-[#ef6890]">
            <span className="hidden md:inline font-medium">Based in </span>
            <span className="font-semibold">Mandaue</span>
          </p>
        </div>
      </header>

      {/* Seepia Rentals Logo */}
      <div className="flex flex-col items-center pt-2 md:pt-6 pb-14 md:pb-[116px] px-6">
        <img
          src="/images/seepia-rental-logo.png"
          alt="Seepia Rentals"
          className="w-[300px] sm:w-[360px] md:w-[420px] h-auto object-contain select-none"
        />
      </div>

      {/* Camera Bento Grid — rendered in sort_order respecting each camera's layout_slot */}
      <main className="w-full max-w-[1040px] px-3 sm:px-6 pb-24 md:pb-[180px] flex flex-col gap-10 md:gap-[32px] items-center">
        {rows.map((row, rowIndex) => {
          if (row.type === "featured") {
            return (
              <div
                key={`featured-${row.camera.id}`}
                className={`w-full ${rowIndex > 0 ? "pt-6 md:pt-4" : ""}`}
              >
                <FeaturedCameraCard camera={row.camera} />
              </div>
            );
          }

          if (row.type === "pair") {
            return (
              <section
                key={`pair-${row.cameras.map((c) => c.id).join("-")}`}
                className="w-full flex flex-col md:flex-row gap-16 md:gap-[32px] pt-10 md:pt-[64px] items-stretch md:items-end justify-center"
              >
                {row.cameras.map((cam) => (
                  <BentoCompactCard
                    key={cam.id}
                    camera={cam}
                    variant={cam.layout_slot === "right" ? "right" : "left"}
                  />
                ))}
              </section>
            );
          }

          return (
            <section
              key={`standard-${row.cameras.map((c) => c.id).join("-")}`}
              className="w-full grid grid-cols-1 md:grid-cols-2 gap-14 md:gap-8 pt-10 md:pt-12"
            >
              {row.cameras.map((cam) => (
                <StandardCameraCard key={cam.id} camera={cam} />
              ))}
            </section>
          );
        })}
      </main>
    </div>
  );
}
