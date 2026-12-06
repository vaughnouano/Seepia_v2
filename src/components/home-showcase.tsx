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

export function HomeShowcase({ cameras }: { cameras: Camera[] }) {
  const featured =
    cameras.find((c) => c.layout_slot === "featured") ?? cameras[0] ?? null;
  const remaining = cameras.filter((c) => c.id !== featured?.id);
  const leftCard =
    remaining.find((c) => c.layout_slot === "left") ?? remaining[0] ?? null;
  const rightCard =
    remaining.find((c) => c.layout_slot === "right" && c.id !== leftCard?.id) ??
    remaining.find((c) => c.id !== leftCard?.id) ??
    null;
  const extraCards = remaining.filter(
    (c) => c.id !== leftCard?.id && c.id !== rightCard?.id
  );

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

      {/* Camera Bento Grid */}
      <main className="w-full max-w-[1040px] px-3 sm:px-6 pb-24 md:pb-[180px] flex flex-col gap-10 md:gap-[32px] items-center">
        {/* 1. Featured Wide Card (G7X - Mark III) */}
        {featured && (
          <section className="w-full md:max-w-[923px] md:ml-auto bg-white rounded-[32px] p-2.5 md:p-3">
            <div className="bg-[#fcf0f4] rounded-[20px] drop-shadow-[1px_5px_0px_rgba(0,0,0,0.25)] flex flex-col md:flex-row md:h-[360px] items-center justify-end relative overflow-visible">
              {/* Camera Image */}
              <div className="relative w-full md:flex-1 flex items-center justify-center md:justify-end pt-2 md:pt-0 md:h-full overflow-visible">
                <img
                  src={featured.image_url}
                  alt={featured.name}
                  className="w-[92%] max-w-[360px] -mt-12 md:mt-0 md:max-w-none md:w-[620px] lg:w-[690px] md:-ml-[128px] md:mr-[-14px] -rotate-[0.13deg] object-contain pointer-events-none select-none camera-shadow-home-g7x z-10"
                />
              </div>

              {/* Frosted Details Panel */}
              <div className="w-full md:w-[320px] md:h-full shrink-0 rounded-[20px] border-2 border-[#fadae5] bg-gradient-to-b from-white/70 from-[18%] to-[#fcf0f4]/70 backdrop-blur-[2px] px-6 md:px-8 py-6 flex flex-col justify-between gap-6 z-20">
                <div className="border-b border-[#cdcdcd] pb-6 pt-1 md:pt-3 flex flex-col gap-4">
                  <CameraBadgeList badges={featured.badges} />
                  <div className="flex flex-col gap-2">
                    <h2 className="font-bold italic text-[32px] md:text-[36px] leading-[38px] tracking-[-1.08px] text-[#1b1b1b]">
                      {featured.name}
                    </h2>
                    <p className="font-extralight italic text-[15px] md:text-[16px] leading-[18px] tracking-[0.32px] text-[#1b1b1b]">
                      {featured.description}
                    </p>
                  </div>
                </div>
                <div className="pb-1 md:pb-2">
                  <BookButton slug={featured.slug} />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 2. Second Row: Left (OSMO Pocket 4) + Right (FZ55 - PIXPRO) */}
        {(leftCard || rightCard) && (
          <section className="w-full flex flex-col md:flex-row gap-14 md:gap-[32px] pt-10 md:pt-[64px] items-stretch md:items-end justify-center">
            {leftCard && (
              <div className="w-full md:w-[397px] md:h-[513px] bg-white rounded-[32px] p-2.5 md:p-3 flex flex-col">
                <div className="bg-[#faf2f5] rounded-[20px] drop-shadow-[3px_4px_0px_rgba(0,0,0,0.25)] flex-1 flex flex-col justify-between relative overflow-visible">
                  <div className="relative h-[160px] md:flex-1 w-full flex items-center justify-center overflow-visible">
                    <img
                      src={leftCard.image_url}
                      alt={leftCard.name}
                      className="w-[270px] sm:w-[310px] md:w-[350px] -mt-24 md:-mt-[90px] object-contain pointer-events-none select-none camera-shadow-osmo z-10"
                    />
                  </div>
                  <div className="w-full rounded-[20px] border-2 border-[#fadae5] bg-gradient-to-b from-white/80 from-[18%] to-[#fcf0f4]/80 px-6 md:px-8 pt-6 pb-7 md:pb-8 flex flex-col gap-6 z-20">
                    <div className="border-b border-[#fadae5] pb-6 pt-2 flex flex-col gap-4">
                      <CameraBadgeList badges={leftCard.badges} />
                      <div className="flex flex-col gap-2">
                        <h2 className="font-bold italic text-[32px] md:text-[36px] leading-[1.1] tracking-[-1.08px] text-[#1b1b1b]">
                          {leftCard.name}
                        </h2>
                        <p className="font-extralight italic text-[15px] md:text-[16px] leading-[18px] tracking-[0.32px] text-[#1b1b1b]">
                          {leftCard.description}
                        </p>
                      </div>
                    </div>
                    <div className="pb-1">
                      <BookButton slug={leftCard.slug} />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {rightCard && (
              <div className="w-full md:w-[563px] md:h-[513px] bg-white rounded-[32px] p-2.5 md:p-3 flex flex-col">
                <div className="bg-[#faf2f5] rounded-[20px] drop-shadow-[4px_3px_0px_rgba(0,0,0,0.25)] flex-1 flex flex-col justify-between relative overflow-visible">
                  <div className="relative h-[175px] md:flex-1 w-full flex items-center justify-center overflow-visible">
                    <img
                      src={rightCard.image_url}
                      alt={rightCard.name}
                      className="w-[300px] sm:w-[360px] md:w-[445px] -mt-12 md:-mt-[72px] rotate-[4.89deg] object-contain pointer-events-none select-none camera-shadow-fz55 z-10"
                    />
                  </div>
                  <div className="w-full rounded-[20px] border-2 border-[#fadae5] bg-gradient-to-b from-white/80 from-[18%] to-[#fcf0f4]/80 px-6 md:px-12 pt-6 pb-7 md:pb-8 flex flex-col gap-6 z-20">
                    <div className="border-b border-[#fadae5] pb-6 pt-2 flex flex-col gap-4">
                      <CameraBadgeList badges={rightCard.badges} />
                      <div className="flex flex-col gap-2">
                        <h2 className="font-bold italic text-[32px] md:text-[36px] leading-[1.1] tracking-[-1.08px] text-[#1b1b1b]">
                          {rightCard.name}
                        </h2>
                        <p className="font-extralight italic text-[15px] md:text-[16px] leading-[18px] tracking-[0.32px] text-[#1b1b1b]">
                          {rightCard.description}
                        </p>
                      </div>
                    </div>
                    <div className="pb-1">
                      <BookButton slug={rightCard.slug} />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* 3. Additional Cameras created via Admin CRUD */}
        {extraCards.length > 0 && (
          <section className="w-full grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
            {extraCards.map((cam) => (
              <div
                key={cam.id}
                className="w-full bg-white rounded-[32px] p-3 flex flex-col"
              >
                <div className="bg-[#faf2f5] rounded-[20px] drop-shadow-[3px_4px_0px_rgba(0,0,0,0.25)] flex-1 flex flex-col justify-between overflow-hidden">
                  <div className="h-[200px] w-full flex items-center justify-center p-4">
                    <img
                      src={cam.image_url}
                      alt={cam.name}
                      className="max-h-[175px] w-auto object-contain camera-shadow-g7x"
                    />
                  </div>
                  <div className="w-full rounded-[20px] border-2 border-[#fadae5] bg-gradient-to-b from-white/80 from-[18%] to-[#fcf0f4]/80 px-6 md:px-8 pt-6 pb-7 flex flex-col gap-6">
                    <div className="border-b border-[#fadae5] pb-5 flex flex-col gap-3">
                      <CameraBadgeList badges={cam.badges} />
                      <h2 className="font-bold italic text-[30px] md:text-[34px] leading-[1.1] tracking-[-1px] text-[#1b1b1b]">
                        {cam.name}
                      </h2>
                      <p className="font-extralight italic text-[15px] leading-[18px] text-[#1b1b1b]">
                        {cam.description}
                      </p>
                    </div>
                    <BookButton slug={cam.slug} />
                  </div>
                </div>
              </div>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
