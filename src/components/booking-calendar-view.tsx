"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  formatIsoDate,
  getMonthCalendarMatrix,
  getRateForTier,
  MONTH_NAMES,
} from "@/lib/utils";
import type { Camera, DurationTier } from "@/types/seepia";

const DRAFT_KEY = "seepia_booking_draft";

interface AvailabilityData {
  blockedDates: string[];
  approvedDates: string[];
  pendingDates: string[];
}

function getConsecutiveDates(startIso: string, count: number): string[] {
  const [y, m, d] = startIso.split("-").map(Number);
  const start = new Date(y, m - 1, d);
  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    const dt = new Date(start);
    dt.setDate(start.getDate() + i);
    result.push(formatIsoDate(dt.getFullYear(), dt.getMonth(), dt.getDate()));
  }
  return result;
}

export function BookingCalendarView({
  cameras,
  initialSlug,
}: {
  cameras: Camera[];
  initialSlug?: string;
}) {
  const router = useRouter();

  const initialIdx = useMemo(() => {
    if (!initialSlug) return 0;
    const found = cameras.findIndex((c) => c.slug === initialSlug);
    return found >= 0 ? found : 0;
  }, [cameras, initialSlug]);

  const [cameraIndex, setCameraIndex] = useState(initialIdx);
  const activeCamera = cameras[cameraIndex] ?? cameras[0];

  const [durationTier, setDurationTier] = useState<DurationTier>("1-2");
  const [customDays, setCustomDays] = useState<number>(4);

  // Start on the current month
  const nowRef = useMemo(() => new Date(), []);
  const currentYear = nowRef.getFullYear();
  const currentMonth = nowRef.getMonth();
  const todayIso = useMemo(
    () => formatIsoDate(currentYear, currentMonth, nowRef.getDate()),
    [currentYear, currentMonth, nowRef]
  );

  const [viewYear, setViewYear] = useState(currentYear);
  const [viewMonth, setViewMonth] = useState(currentMonth);

  // Mobile two-step flow matching Figma calendar_page__mobile-view
  const [mobileStep, setMobileStep] = useState<"camera" | "calendar">("camera");

  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [availability, setAvailability] = useState<AvailabilityData>({
    blockedDates: [],
    approvedDates: [],
    pendingDates: [],
  });
  const [loadingAvail, setLoadingAvail] = useState(false);

  const unavailableSet = useMemo(() => {
    return new Set([...availability.blockedDates, ...availability.approvedDates]);
  }, [availability]);

  const fetchAvailability = useCallback(async (cameraId: string) => {
    setLoadingAvail(true);
    try {
      const res = await fetch(`/api/availability?cameraId=${encodeURIComponent(cameraId)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as AvailabilityData;
        setAvailability(data);
      }
    } catch {
      // ignore network error
    } finally {
      setLoadingAvail(false);
    }
  }, []);

  useEffect(() => {
    if (activeCamera) {
      fetchAvailability(activeCamera.id);
      setSelectedDates([]);
    }
  }, [activeCamera, fetchAvailability]);

  if (!activeCamera) {
    return (
      <div className="seepia-booking-bg min-h-screen flex items-center justify-center p-6">
        <div className="bg-white rounded-[24px] p-8 text-center text-[#99435c]">
          <p className="text-xl font-semibold">No active cameras available right now.</p>
          <Button asChild className="mt-4">
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const ratePerDay = getRateForTier(activeCamera, durationTier);
  const weeks = getMonthCalendarMatrix(viewYear, viewMonth);
  const canGoPrevMonth =
    viewYear > currentYear || (viewYear === currentYear && viewMonth > currentMonth);

  const handlePrevCamera = () => {
    setCameraIndex((prev) => (prev - 1 + cameras.length) % cameras.length);
  };

  const handleNextCamera = () => {
    setCameraIndex((prev) => (prev + 1) % cameras.length);
  };

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const isDateBlockedOrPast = (isoDate: string) =>
    isoDate < todayIso || unavailableSet.has(isoDate);

  const handleTierChange = (tier: DurationTier) => {
    setDurationTier(tier);
    if (selectedDates.length > 0) {
      const first = [...selectedDates].sort()[0];
      const desired = tier === "1-2" ? 2 : tier === "3-4" ? 3 : Math.max(4, customDays);
      const range = getConsecutiveDates(first, desired);
      if (range.every((d) => !isDateBlockedOrPast(d))) {
        setSelectedDates(range);
      } else {
        setSelectedDates([first]);
      }
    }
  };

  const handleCustomDaysChange = (nextDays: number) => {
    const clamped = Math.max(4, Math.min(30, nextDays));
    setCustomDays(clamped);
    if (durationTier === "custom" && selectedDates.length > 0) {
      const first = [...selectedDates].sort()[0];
      const range = getConsecutiveDates(first, clamped);
      if (range.every((d) => !isDateBlockedOrPast(d))) {
        setSelectedDates(range);
      }
    }
  };

  const handleDateClick = (isoDate: string) => {
    if (isoDate < todayIso) {
      toast.error("Past dates cannot be booked.");
      return;
    }
    if (unavailableSet.has(isoDate)) {
      toast.error("That date is already booked or unavailable.");
      return;
    }

    if (durationTier === "custom") {
      // Select N consecutive days starting from clicked date (min 4 days)
      const range = getConsecutiveDates(isoDate, Math.max(4, customDays));
      if (range.some((d) => isDateBlockedOrPast(d))) {
        toast.error(
          `Cannot select ${customDays} consecutive days starting here — one or more dates are unavailable.`
        );
        return;
      }
      setSelectedDates(range);
      return;
    }

    const maxDays = durationTier === "1-2" ? 2 : 4;
    const minDays = durationTier === "3-4" ? 3 : 1;

    if (selectedDates.includes(isoDate)) {
      const remaining = selectedDates.filter((d) => d !== isoDate);
      setSelectedDates(remaining);
      return;
    }

    if (selectedDates.length === 0) {
      // Auto-select convenient default span (2 days for 1-2, 3 days for 3-4) if available, otherwise 1 day
      const preferredCount = durationTier === "1-2" ? 2 : 3;
      const autoRange = getConsecutiveDates(isoDate, preferredCount);
      if (autoRange.every((d) => !isDateBlockedOrPast(d))) {
        setSelectedDates(autoRange);
      } else {
        setSelectedDates([isoDate]);
      }
      return;
    }

    if (selectedDates.length < maxDays) {
      setSelectedDates([...selectedDates, isoDate].sort());
      return;
    }

    // Start fresh selection from clicked date
    const preferredCount = minDays > 1 ? minDays : 1;
    const autoRange = getConsecutiveDates(isoDate, preferredCount);
    if (autoRange.every((d) => !isDateBlockedOrPast(d))) {
      setSelectedDates(autoRange);
    } else {
      setSelectedDates([isoDate]);
    }
  };

  const handleProceedToForm = () => {
    if (selectedDates.length === 0) {
      toast.error("Please select your desired available date(s) on the calendar first.");
      return;
    }
    if (durationTier === "3-4" && selectedDates.length < 3) {
      toast.error("Please select 3 to 4 days for the 3-4 Days tier.");
      return;
    }
    if (durationTier === "custom" && selectedDates.length < 4) {
      toast.error("Custom rentals require at least 4 days.");
      return;
    }

    const sortedDates = [...selectedDates].sort();
    try {
      const existingRaw = sessionStorage.getItem(DRAFT_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : {};
      sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          ...existing,
          cameraId: activeCamera.id,
          cameraSlug: activeCamera.slug,
          cameraName: activeCamera.name,
          durationTier,
          pricePerDay: ratePerDay,
          rentalDates: sortedDates,
        })
      );
    } catch {
      // ignore
    }

    const qs = new URLSearchParams({
      camera: activeCamera.slug,
      tier: durationTier,
      dates: sortedDates.join(","),
    });
    router.push(`/form?${qs.toString()}`);
  };

  // Shared Left Camera Card JSX
  const renderCameraCard = (isMobileMode: boolean) => (
    <div className="bg-[#faf2f5] border-2 border-[#fcf0f4] drop-shadow-[4px_4px_0px_rgba(0,0,0,0.25)] rounded-[20px] flex flex-col justify-between h-full min-h-[540px] md:min-h-[580px] w-full">
      {/* Camera Stage */}
      <div className="flex-1 flex items-center justify-center px-6 py-3 relative">
        <img
          src={activeCamera.image_url}
          alt={activeCamera.name}
          className={`max-h-[205px] md:max-h-[220px] w-auto object-contain select-none pointer-events-none ${
            activeCamera.slug.includes("osmo")
              ? "camera-shadow-osmo"
              : activeCamera.slug.includes("fz55")
              ? "camera-shadow-fz55 rotate-[3deg]"
              : "camera-shadow-g7x -rotate-[0.13deg]"
          }`}
        />
      </div>

      {/* Bottom Frosted Controls */}
      <div className="rounded-[24px] md:rounded-[15px] border-2 border-[#fadae5] bg-gradient-to-b from-white/60 from-[18%] to-[#fcf0f4]/60 px-6 md:px-8 py-5 flex flex-col gap-4">
        {/* Duration Tier Buttons */}
        <div className="grid grid-cols-3 gap-3 pb-1">
          <Button
            type="button"
            variant={durationTier === "1-2" ? "seepia" : "seepiaOutline"}
            size="sm"
            onClick={() => handleTierChange("1-2")}
            className="h-[36px] px-2 text-[14px] md:text-[16px] tracking-[-0.32px]"
          >
            1-2 Day
          </Button>
          <Button
            type="button"
            variant={durationTier === "3-4" ? "seepia" : "seepiaOutline"}
            size="sm"
            onClick={() => handleTierChange("3-4")}
            className="h-[36px] px-2 text-[14px] md:text-[16px] tracking-[-0.32px]"
          >
            3-4 Days
          </Button>
          <Button
            type="button"
            variant={durationTier === "custom" ? "seepia" : "seepiaOutline"}
            size="sm"
            onClick={() => handleTierChange("custom")}
            className="h-[36px] px-2 text-[14px] md:text-[16px] tracking-[-0.32px]"
          >
            {durationTier === "custom" ? "Custom" : "custom"}
          </Button>
        </div>

        {/* Camera Title + Switcher OR Custom Day Counter (exact Figma Frame 3 Variant3) */}
        <div className="border-b-2 border-[#fadae5] pb-5 pt-2 flex flex-col gap-2">
          {durationTier === "custom" ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <input
                  type="number"
                  min={4}
                  max={30}
                  value={customDays}
                  onChange={(e) => handleCustomDaysChange(Number(e.target.value) || 4)}
                  aria-label="Custom number of days"
                  className="flex-1 h-[40px] rounded-[8px] border-2 border-[#99435c] bg-[#fcf0f4] px-3 text-[18px] font-semibold text-[#1b1b1b] focus:outline-none focus:border-[#ef6890]"
                />
                <button
                  type="button"
                  onClick={() => handleCustomDaysChange(customDays + 1)}
                  aria-label="Increase days"
                  className="h-[40px] px-5 rounded-[8px] border-2 border-[#ef6890] bg-gradient-to-b from-[#ef6890] to-[#bf5373] text-white flex items-center justify-center cursor-pointer hover:brightness-105"
                >
                  <Plus className="size-5 stroke-[2.5]" />
                </button>
                <button
                  type="button"
                  onClick={() => handleCustomDaysChange(customDays - 1)}
                  aria-label="Decrease days"
                  className="h-[40px] px-5 rounded-[8px] border-2 border-[#ef6890] bg-gradient-to-b from-[#ef6890] to-[#bf5373] text-white flex items-center justify-center cursor-pointer hover:brightness-105"
                >
                  <Minus className="size-5 stroke-[2.5]" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-[15px] text-[#ef6890] tracking-[-0.3px]">
                  At least 4 days.
                </p>
                <div className="flex items-center gap-1 text-xs font-bold italic text-[#1b1b1b]">
                  <span>{activeCamera.name}</span>
                  <button
                    type="button"
                    onClick={handlePrevCamera}
                    aria-label="Previous camera"
                    className="p-0.5 text-[#ef6890] hover:scale-110 transition-transform cursor-pointer"
                  >
                    <ChevronLeft className="size-5 stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextCamera}
                    aria-label="Next camera"
                    className="p-0.5 text-[#ef6890] hover:scale-110 transition-transform cursor-pointer"
                  >
                    <ChevronRight className="size-5 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 pb-1">
                <div className="bg-white px-2 py-0.5 rounded-[4px]">
                  <h1 className="font-extrabold italic text-[22px] md:text-[24px] leading-[32px] tracking-[-0.72px] text-[#1b1b1b]">
                    {activeCamera.name}
                  </h1>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrevCamera}
                    aria-label="Previous camera"
                    className="size-8 flex items-center justify-center text-[#ef6890] hover:scale-110 transition-transform cursor-pointer"
                  >
                    <ChevronLeft className="size-7 stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextCamera}
                    aria-label="Next camera"
                    className="size-8 flex items-center justify-center text-[#ef6890] hover:scale-110 transition-transform cursor-pointer"
                  >
                    <ChevronRight className="size-7 stroke-[2.5]" />
                  </button>
                </div>
              </div>
              <div className="bg-white/90 px-1 py-0.5 rounded-[4px]">
                <p className="font-light text-[15px] leading-[19px] tracking-[-0.45px] text-[#1b1b1b]">
                  Choose and click on your desired available date on the calendar, then click Book. :)
                </p>
              </div>
            </>
          )}
        </div>

        {/* Bottom CTA Row */}
        <div className="flex items-stretch gap-4 pb-2">
          {isMobileMode ? (
            <Button
              type="button"
              variant="seepia"
              onClick={() => setMobileStep("calendar")}
              className="flex-1 h-[58px] rounded-[12px] text-[24px] font-semibold tracking-[-0.48px]"
            >
              Calendar
            </Button>
          ) : (
            <Button
              type="button"
              variant="seepia"
              onClick={handleProceedToForm}
              className="flex-1 h-[68px] px-7 md:px-9 justify-between rounded-[8px]"
            >
              <span className="text-[28px] md:text-[32px] font-semibold tracking-[-0.64px]">
                Book
              </span>
              <span className="flex flex-col items-end leading-tight">
                <span className="text-[22px] md:text-[24px] font-bold tracking-[-0.48px]">
                  ₱ {ratePerDay}
                </span>
                <span className="text-[13px] md:text-[14px] font-normal tracking-[-0.28px]">
                  per day
                </span>
              </span>
            </Button>
          )}

          <Button
            asChild
            variant="seepia"
            className="w-[64px] h-auto px-3 rounded-[12px] md:rounded-[8px] shrink-0"
          >
            <Link href="/" aria-label="Back to Home">
              <img
                src="/icon/home-icon-svg.svg"
                alt="Home"
                width={32}
                height={32}
                className="size-8"
              />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );

  // Shared Right Calendar Card JSX
  const renderCalendarCard = (isMobileMode: boolean) => (
    <div
      className={
        isMobileMode
          ? "w-full flex flex-col justify-between min-h-[calc(100vh-48px)]"
          : "bg-[#faf2f5] rounded-[20px] p-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.25)] min-h-[580px] h-full flex flex-col"
      }
    >
      <div
        className={
          isMobileMode
            ? "flex flex-col gap-5 pt-4"
            : "flex-1 rounded-[15px] border-2 border-[#fadae5] bg-gradient-to-b from-white/60 from-[18%] to-[#fcf0f4]/60 px-6 md:px-8 py-6 flex flex-col gap-5"
        }
      >
        {isMobileMode && (
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={() => setMobileStep("camera")}
              className="inline-flex items-center gap-1 text-sm font-medium text-[#ef6890] cursor-pointer"
            >
              <ChevronLeft className="size-4" />
              <span>{activeCamera.name} ({durationTier === "1-2" ? "1-2 Day" : durationTier === "3-4" ? "3-4 Days" : `${customDays} Days`})</span>
            </button>
            {selectedDates.length > 0 && (
              <span className="text-xs font-semibold text-[#99435c] bg-[#fadae5] px-2.5 py-1 rounded-full">
                {selectedDates.length} day{selectedDates.length > 1 ? "s" : ""} selected
              </span>
            )}
          </div>
        )}

        {/* Month / Year Header + Prev/Next */}
        <div className="border-b border-[#fadae5] pb-5 pt-1 px-2 flex items-center justify-between">
          <div className="flex flex-col">
            <h2 className="font-bold text-[32px] leading-[36px] tracking-[-0.96px] text-[#1b1b1b]">
              {MONTH_NAMES[viewMonth]}
            </h2>
            <p className="text-[16px] leading-[22px] tracking-[-0.48px] text-[#1b1b1b]">
              {viewYear}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="seepia"
              disabled={!canGoPrevMonth}
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="size-[52px] md:size-[56px] p-0 rounded-[8px]"
            >
              <span className="w-0 h-0 border-y-[8px] border-y-transparent border-r-[13px] border-r-white -ml-0.5" />
            </Button>
            <Button
              type="button"
              variant="seepia"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="size-[52px] md:size-[56px] p-0 rounded-[8px]"
            >
              <span className="w-0 h-0 border-y-[8px] border-y-transparent border-l-[13px] border-l-white ml-0.5" />
            </Button>
          </div>
        </div>

        {/* Weekday labels */}
        <div className="flex-1 flex flex-col gap-2.5">
          <div className="grid grid-cols-7 gap-2 text-center text-[15px] md:text-[16px] text-[#99435c] pb-1">
            {(isMobileMode
              ? ["S", "M", "T", "W", "TH", "F", "S"]
              : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
            ).map((day, idx) => (
              <span
                key={`${day}-${idx}`}
                className={idx === 0 || idx === 6 ? "font-bold" : "font-normal"}
              >
                {day}
              </span>
            ))}
          </div>

          {/* Calendar Day Tiles */}
          <div
            className={`flex-1 flex flex-col gap-2.5 ${
              loadingAvail ? "opacity-60" : "opacity-100"
            } transition-opacity`}
          >
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-cols-7 gap-2 md:gap-[10px] flex-1">
                {week.map((day, dIdx) => {
                  if (day === null) {
                    return (
                      <div
                        key={`empty-${wIdx}-${dIdx}`}
                        className="rounded-[8px] bg-[#faf2f5] min-h-[44px] md:min-h-[52px]"
                      />
                    );
                  }

                  const iso = formatIsoDate(viewYear, viewMonth, day);
                  const isPast = iso < todayIso;
                  const isUnavailable = unavailableSet.has(iso);
                  const isDisabled = isPast || isUnavailable;
                  const isSelected = selectedDates.includes(iso);
                  const isToday = iso === todayIso;

                  let tileClasses =
                    "rounded-[8px] min-h-[44px] md:min-h-[52px] flex items-center justify-center text-[20px] md:text-[24px] font-bold transition-all select-none ";

                  if (isPast) {
                    tileClasses +=
                      "bg-transparent text-[#e5b3c4] font-medium cursor-not-allowed";
                  } else if (isUnavailable) {
                    tileClasses +=
                      "bg-[#faf2f5] border-2 border-[#fadae5] text-[#fadae5] cursor-not-allowed";
                  } else if (isSelected) {
                    tileClasses +=
                      "bg-[#fadae5] border-2 border-[#99435c] text-[#99435c] cursor-pointer scale-[1.02] shadow-sm";
                  } else if (isToday) {
                    tileClasses +=
                      "bg-[#ef6890] text-[#fcf0f4] font-extrabold cursor-pointer hover:brightness-105";
                  } else {
                    tileClasses +=
                      "bg-[#fadae5] text-[#99435c] cursor-pointer hover:border-2 hover:border-[#ef6890]";
                  }

                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => handleDateClick(iso)}
                      aria-pressed={isSelected}
                      title={
                        isPast
                          ? "Past date"
                          : isUnavailable
                          ? "Booked / Unavailable"
                          : isSelected
                          ? "Selected rental date"
                          : "Available"
                      }
                      className={tileClasses}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Book Bar matching Figma 277:1121 */}
      {isMobileMode && (
        <div className="flex items-stretch gap-4 pt-8 pb-4">
          <Button
            type="button"
            variant="seepia"
            onClick={handleProceedToForm}
            className="flex-1 h-[70px] px-7 justify-between rounded-[16px]"
          >
            <span className="text-[28px] font-semibold tracking-[-0.64px]">Book</span>
            <span className="flex flex-col items-end leading-tight">
              <span className="text-[22px] font-bold tracking-[-0.48px]">
                ₱ {ratePerDay}
              </span>
              <span className="text-[13px] font-normal tracking-[-0.28px]">
                per day
              </span>
            </span>
          </Button>
          <Button
            asChild
            variant="seepia"
            className="w-[64px] h-[70px] px-3 rounded-[16px] shrink-0"
          >
            <Link href="/" aria-label="Back to Home">
              <img
                src="/icon/home-icon-svg.svg"
                alt="Home"
                width={32}
                height={32}
                className="size-8"
              />
            </Link>
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <main className="seepia-booking-bg min-h-screen w-full flex items-center justify-center p-4 md:p-8">
      {/* Desktop 2-column layout (matches Figma booking_page 188:203) */}
      <div className="hidden md:grid bg-white rounded-[32px] p-3 grid-cols-[459px_561px] gap-[14px] max-w-full shadow-[0_8px_30px_rgba(239,104,144,0.12)]">
        {renderCameraCard(false)}
        {renderCalendarCard(false)}
      </div>

      {/* Mobile 2-step layout (matches Figma calendar_page__mobile-view 277:255 & 277:1081) */}
      <div className="md:hidden w-full max-w-[420px]">
        {mobileStep === "camera" ? renderCameraCard(true) : renderCalendarCard(true)}
      </div>
    </main>
  );
}
