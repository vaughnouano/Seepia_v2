"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarOff,
  Camera as CameraIcon,
  ExternalLink,
  Filter,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { BookingFormDialog } from "@/components/admin/booking-form-dialog";
import { CameraCrudDialog } from "@/components/admin/camera-crud-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatIsoDate,
  formatSubmittedTime,
  getMonthCalendarMatrix,
  MONTH_NAMES,
  parseIsoDate,
} from "@/lib/utils";
import type { Booking, BookingStatus, Camera } from "@/types/seepia";

interface AvailabilityData {
  blockedDates: string[];
  approvedDates: string[];
  pendingDates: string[];
}

export function AdminDashboard({
  initialCameras,
  initialBookings,
  adminName,
  storageMode,
}: {
  initialCameras: Camera[];
  initialBookings: Booking[];
  adminName: string;
  storageMode: "supabase" | "local";
}) {
  const router = useRouter();

  const [cameras, setCameras] = useState<Camera[]>(initialCameras);
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);

  const [activeStatus, setActiveStatus] = useState<BookingStatus>("pending");
  const [selectedCameraId, setSelectedCameraId] = useState<string>(
    initialCameras[0]?.id ?? "all"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDateFilter, setSelectedDateFilter] = useState<string | null>(null);

  // Calendar state starts on the current month
  const nowRef = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(nowRef.getFullYear());
  const [viewMonth, setViewMonth] = useState(nowRef.getMonth());
  const [calendarMode, setCalendarMode] = useState<"filter" | "block">("filter");
  const [availability, setAvailability] = useState<AvailabilityData>({
    blockedDates: [],
    approvedDates: [],
    pendingDates: [],
  });

  // Modals
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Booking | null>(null);

  const refreshData = useCallback(async () => {
    try {
      const [camRes, bookRes] = await Promise.all([
        fetch("/api/cameras?all=true", { cache: "no-store" }),
        fetch("/api/bookings", { cache: "no-store" }),
      ]);
      if (camRes.ok) {
        const d = await camRes.json();
        setCameras(d.cameras ?? []);
      }
      if (bookRes.ok) {
        const d = await bookRes.json();
        setBookings(d.bookings ?? []);
      }
    } catch {
      toast.error("Failed to refresh dashboard data");
    }
  }, []);

  const refreshAvailability = useCallback(async (camId: string) => {
    if (!camId || camId === "all") return;
    try {
      const res = await fetch(`/api/availability?cameraId=${encodeURIComponent(camId)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as AvailabilityData;
        setAvailability(data);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const camIdForCalendar =
      selectedCameraId === "all" ? cameras[0]?.id : selectedCameraId;
    if (camIdForCalendar) {
      refreshAvailability(camIdForCalendar);
    }
  }, [selectedCameraId, cameras, bookings, refreshAvailability]);

  const blockedSet = useMemo(() => new Set(availability.blockedDates), [availability]);
  const approvedDateSet = useMemo(() => new Set(availability.approvedDates), [availability]);
  const pendingDateSet = useMemo(() => new Set(availability.pendingDates), [availability]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (b.status !== activeStatus) return false;
      if (selectedCameraId !== "all" && b.camera_id !== selectedCameraId) return false;
      if (selectedDateFilter && !b.rental_dates.includes(selectedDateFilter)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          b.full_name.toLowerCase().includes(q) ||
          b.email.toLowerCase().includes(q) ||
          b.contact_no.toLowerCase().includes(q) ||
          (b.camera_name || "").toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [bookings, activeStatus, selectedCameraId, selectedDateFilter, searchQuery]);

  const statusCounts = useMemo(() => {
    const byCamera = bookings.filter(
      (b) => selectedCameraId === "all" || b.camera_id === selectedCameraId
    );
    return {
      pending: byCamera.filter((b) => b.status === "pending").length,
      approved: byCamera.filter((b) => b.status === "approved").length,
      done: byCamera.filter((b) => b.status === "done").length,
      rejected: byCamera.filter((b) => b.status === "rejected").length,
    };
  }, [bookings, selectedCameraId]);

  const weeks = getMonthCalendarMatrix(viewYear, viewMonth);
  const highlightTodayIso = formatIsoDate(
    nowRef.getFullYear(),
    nowRef.getMonth(),
    nowRef.getDate()
  );

  const handlePrevMonth = () => {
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

  const handleCalendarDayClick = async (iso: string) => {
    if (calendarMode === "block") {
      const targetCamId =
        selectedCameraId === "all" ? cameras[0]?.id : selectedCameraId;
      if (!targetCamId) return;
      try {
        const res = await fetch("/api/availability", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cameraId: targetCamId, date: iso }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update date");
        toast.success(data.blocked ? `Blocked ${iso}` : `Unblocked ${iso}`);
        await refreshAvailability(targetCamId);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Could not toggle date");
      }
      return;
    }

    setSelectedDateFilter((prev) => (prev === iso ? null : iso));
  };

  const handleQuickStatusUpdate = async (booking: Booking, nextStatus: BookingStatus) => {
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Failed to update status");
      }
      toast.success(
        nextStatus === "done"
          ? `Marked ${booking.full_name}'s rental as Done!`
          : `Updated ${booking.full_name} to ${nextStatus}`
      );
      await refreshData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleDeleteBooking = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/bookings/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete booking");
      toast.success(`Deleted booking for ${deleteTarget.full_name}`);
      setDeleteTarget(null);
      await refreshData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    toast.success("Logged out");
    router.push("/admin/login");
    router.refresh();
  };

  const activeStatusLabel =
    activeStatus === "pending"
      ? "Pending"
      : activeStatus === "approved"
      ? "Approved"
      : activeStatus === "done"
      ? "Done"
      : "Rejected";

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4 py-8 lg:py-16">
      {/* Subtle Top Admin Utility Bar */}
      <div className="w-full max-w-[1050px] flex flex-wrap items-center justify-between gap-3 pb-4 mb-2 border-b border-[#fadae5]">
        <div className="flex items-center gap-2 text-sm text-[#99435c]">
          <span className="font-semibold text-[#ef6890]">{adminName}</span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#fcf0f4] border border-[#fadae5]">
            {storageMode === "supabase" ? "Supabase Connected" : "Local Demo DB"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="seepia"
            size="sm"
            onClick={() => {
              setEditingBooking(null);
              setBookingModalOpen(true);
            }}
            className="h-9 text-sm shadow-[2px_4px_0px_0px_#803d50]"
          >
            <Plus className="size-4" />
            <span>New Booking</span>
          </Button>
          <Button
            type="button"
            variant="seepiaOutline"
            size="sm"
            onClick={() => setCameraModalOpen(true)}
            className="h-9 text-sm shadow-[2px_4px_0px_0px_#ef6890]"
          >
            <CameraIcon className="size-4" />
            <span>Manage Cameras ({cameras.length})</span>
          </Button>
          <Button asChild variant="ghost" size="sm" className="h-9 text-sm">
            <Link href="/" target="_blank">
              <ExternalLink className="size-4" />
              <span className="hidden sm:inline">Storefront</span>
            </Link>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="h-9 text-sm text-[#99435c]"
          >
            <LogOut className="size-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>

      {/* Main 2-Column Figma Layout (matches admin_page 199:2 & 596:303) */}
      <div className="w-full max-w-[1050px] flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 pt-2">
        {/* LEFT COLUMN: Calendar + Seepia Logo */}
        <div className="w-full max-w-[435px] flex flex-col items-center gap-4 shrink-0">
          <div className="bg-white rounded-[15px] p-3 w-full">
            <div className="flex flex-col gap-3 px-2 py-4 w-full">
              {/* Month Header */}
              <div className="border-b border-[#fadae5] pb-5 pt-2 px-2 flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-[32px] leading-[36px] tracking-[-0.96px] text-[#1b1b1b]">
                    {MONTH_NAMES[viewMonth]}
                  </h2>
                  <p className="text-[16px] tracking-[-0.48px] text-[#1b1b1b]">
                    {viewYear}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="seepia"
                    onClick={handlePrevMonth}
                    aria-label="Previous month"
                    className="size-[52px] p-0 rounded-[8px]"
                  >
                    <span className="w-0 h-0 border-y-[8px] border-y-transparent border-r-[13px] border-r-white -ml-0.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="seepia"
                    onClick={handleNextMonth}
                    aria-label="Next month"
                    className="size-[52px] p-0 rounded-[8px]"
                  >
                    <span className="w-0 h-0 border-y-[8px] border-y-transparent border-l-[13px] border-l-white ml-0.5" />
                  </Button>
                </div>
              </div>

              {/* Calendar Mode Switcher: Filter vs Block/Unblock */}
              <div className="flex items-center justify-between gap-2 px-1 pt-1">
                <div className="inline-flex rounded-[8px] bg-[#fcf0f4] p-0.5 border border-[#fadae5]">
                  <button
                    type="button"
                    onClick={() => setCalendarMode("filter")}
                    className={`px-2.5 py-1 text-xs font-medium rounded-[6px] inline-flex items-center gap-1 cursor-pointer transition-colors ${
                      calendarMode === "filter"
                        ? "bg-[#ef6890] text-white"
                        : "text-[#99435c]"
                    }`}
                  >
                    <Filter className="size-3" />
                    <span>Filter Dates</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalendarMode("block")}
                    className={`px-2.5 py-1 text-xs font-medium rounded-[6px] inline-flex items-center gap-1 cursor-pointer transition-colors ${
                      calendarMode === "block"
                        ? "bg-[#ef6890] text-white"
                        : "text-[#99435c]"
                    }`}
                  >
                    <CalendarOff className="size-3" />
                    <span>Block / Unblock</span>
                  </button>
                </div>
                {selectedDateFilter && (
                  <button
                    type="button"
                    onClick={() => setSelectedDateFilter(null)}
                    className="text-xs text-[#ef6890] font-semibold inline-flex items-center gap-1 cursor-pointer hover:underline"
                  >
                    <span>{selectedDateFilter}</span>
                    <X className="size-3" />
                  </button>
                )}
              </div>

              {/* Weekday Headers */}
              <div className="grid grid-cols-7 gap-1.5 text-center text-[15px] text-[#99435c] pb-1 pt-1">
                {["S", "M", "T", "W", "TH", "F", "S"].map((d, i) => (
                  <span key={`${d}-${i}`} className={i === 0 || i === 6 ? "font-bold" : ""}>
                    {d}
                  </span>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="flex flex-col gap-2">
                {weeks.map((week, wIdx) => (
                  <div key={wIdx} className="grid grid-cols-7 gap-1.5">
                    {week.map((day, dIdx) => {
                      if (day === null) {
                        return (
                          <div
                            key={`e-${wIdx}-${dIdx}`}
                            className="h-[44px] rounded-[8px] bg-[#faf2f5]"
                          />
                        );
                      }

                      const iso = formatIsoDate(viewYear, viewMonth, day);
                      const isBlocked = blockedSet.has(iso);
                      const isApproved = approvedDateSet.has(iso);
                      const isPending = pendingDateSet.has(iso);
                      const isToday = iso === highlightTodayIso;
                      const isFiltered = selectedDateFilter === iso;

                      let cls =
                        "h-[44px] rounded-[8px] flex items-center justify-center text-[21px] font-bold transition-all cursor-pointer relative ";

                      if (isFiltered) {
                        cls +=
                          "bg-[#fadae5] border-2 border-[#99435c] text-[#99435c] scale-[1.04]";
                      } else if (isToday) {
                        cls += "bg-[#ef6890] text-[#faf2f5] font-extrabold";
                      } else if (isBlocked || isApproved) {
                        cls +=
                          "bg-[#faf2f5] border-2 border-[#fadae5] text-[#fadae5] hover:border-[#ef6890]";
                      } else {
                        cls +=
                          "bg-[#fadae5] text-[#99435c] hover:border-2 hover:border-[#ef6890]";
                      }

                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => handleCalendarDayClick(iso)}
                          title={
                            calendarMode === "block"
                              ? isBlocked
                                ? "Click to unblock date"
                                : "Click to block date"
                              : isApproved
                              ? "Approved booking on this date (click to filter)"
                              : isBlocked
                              ? "Manually blocked (switch to Block/Unblock to toggle)"
                              : isPending
                              ? "Pending request on this date (click to filter)"
                              : "Available (click to filter)"
                          }
                          className={cls}
                        >
                          <span>{day}</span>
                          {isPending && !isToday && (
                            <span className="absolute bottom-1 size-1.5 rounded-full bg-[#ef6890]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-[11px] text-[#99435c]">
                <span className="inline-flex items-center gap-1">
                  <span className="size-2.5 rounded-[3px] bg-[#fadae5] inline-block" /> Available
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="size-2.5 rounded-[3px] bg-[#faf2f5] border border-[#fadae5] inline-block" />{" "}
                  Booked/Blocked
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="size-2 rounded-full bg-[#ef6890] inline-block" /> Has Pending
                </span>
              </div>
            </div>
          </div>

          {/* Desktop Logo below Calendar (matches Figma 210:831) */}
          <div className="hidden lg:flex justify-center pt-2">
            <img
              src="/images/seepia-rental-logo.png"
              alt="Seepia Rentals"
              className="w-[360px] h-auto object-contain"
            />
          </div>
        </div>

        {/* RIGHT COLUMN: Queue Header + Booking Cards (matches Figma 210:589) */}
        <div className="w-full lg:w-[584px] bg-white rounded-[15px] p-2 sm:p-4 flex flex-col gap-5">
          {/* Header Filter Card */}
          <div className="bg-[#faf2f5] border-2 border-[#fcf0f4] rounded-[15px] p-2">
            <div className="rounded-[15px] border-2 border-[#fadae5] bg-gradient-to-b from-white/60 from-[18%] to-[#fcf0f4]/60 px-5 sm:px-8 py-4 flex flex-col gap-3">
              {/* Count Row */}
              <div className="border-b-2 border-[#fadae5] pb-4 pt-1 flex items-center justify-between gap-2">
                <div className="bg-white px-2 py-0.5 rounded-[4px]">
                  <p className="text-[28px] sm:text-[32px] leading-[32px] tracking-[-0.96px] text-[#ef6890]">
                    <span className="font-normal">{activeStatusLabel}: </span>
                    <span className="font-semibold">{filteredBookings.length}</span>
                  </p>
                </div>

                {/* Extra status pills for Complete CRUD visibility (Done / Rejected) */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveStatus("done")}
                    className={`px-2.5 py-1 rounded-[6px] text-xs font-medium border cursor-pointer transition-colors ${
                      activeStatus === "done"
                        ? "bg-[#ef6890] text-white border-[#ef6890]"
                        : "bg-white text-[#99435c] border-[#fadae5] hover:bg-[#fcf0f4]"
                    }`}
                  >
                    Done ({statusCounts.done})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveStatus("rejected")}
                    className={`px-2.5 py-1 rounded-[6px] text-xs font-medium border cursor-pointer transition-colors ${
                      activeStatus === "rejected"
                        ? "bg-[#ef6890] text-white border-[#ef6890]"
                        : "bg-white text-[#99435c] border-[#fadae5] hover:bg-[#fcf0f4]"
                    }`}
                  >
                    Rejected ({statusCounts.rejected})
                  </button>
                </div>
              </div>

              {/* Pending / Approved Flat Toggle Buttons (matches Figma 596:289) */}
              <div className="border-b-2 border-[#fadae5] pb-4 pt-1 grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant={activeStatus === "pending" ? "seepiaFlat" : "seepiaFlatOutline"}
                  size="sm"
                  onClick={() => setActiveStatus("pending")}
                  className="h-[36px] text-[16px]"
                >
                  Pending ({statusCounts.pending})
                </Button>
                <Button
                  type="button"
                  variant={activeStatus === "approved" ? "seepiaFlat" : "seepiaFlatOutline"}
                  size="sm"
                  onClick={() => setActiveStatus("approved")}
                  className="h-[36px] text-[16px]"
                >
                  Approved ({statusCounts.approved})
                </Button>
              </div>

              {/* Camera Filter Pills (matches Figma 210:702) */}
              <div className="border-b-2 border-[#fadae5] pb-4 pt-1 flex flex-wrap items-center gap-2.5">
                {cameras.map((cam) => {
                  const isActive = selectedCameraId === cam.id;
                  return (
                    <Button
                      key={cam.id}
                      type="button"
                      variant={isActive ? "seepia" : "seepiaOutline"}
                      size="sm"
                      onClick={() => setSelectedCameraId(cam.id)}
                      className={`h-[36px] px-3 shrink-0 ${
                        isActive ? "text-[15px] font-semibold" : "text-[14px] font-normal"
                      }`}
                    >
                      {cam.name}
                    </Button>
                  );
                })}
                <Button
                  type="button"
                  variant={selectedCameraId === "all" ? "seepia" : "seepiaOutline"}
                  size="sm"
                  onClick={() => setSelectedCameraId("all")}
                  className="h-[36px] px-3 shrink-0 text-[14px]"
                >
                  All
                </Button>
              </div>

              {/* Search bar */}
              <div className="relative pt-1">
                <Search className="size-4 text-[#99435c]/60 absolute left-3 top-1/2 -translate-y-1/2 mt-0.5" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search renter name, email, or phone..."
                  className="h-[38px] pl-9 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Booking Cards Queue (Vertical scrollable on desktop, horizontal scroll on mobile like Figma 283:238) */}
          <div className="flex flex-row lg:flex-col gap-4 overflow-x-auto lg:overflow-x-visible lg:max-h-[450px] lg:overflow-y-auto seepia-scrollbar pb-3 lg:pr-2">
            {filteredBookings.length === 0 ? (
              <div className="w-full rounded-[15px] border-2 border-dashed border-[#fadae5] bg-[#fcf0f4]/50 p-10 text-center text-[#99435c]">
                <p className="text-lg font-medium">
                  No {activeStatusLabel.toLowerCase()} bookings found.
                </p>
                <p className="text-sm opacity-75 mt-1">
                  {selectedDateFilter
                    ? `Try clearing the date filter (${selectedDateFilter}).`
                    : "Switch tabs or click New Booking to add one."}
                </p>
              </div>
            ) : (
              filteredBookings.map((booking) => {
                const dateDays = booking.rental_dates
                  .map((iso) => {
                    const { monthIndex, day } = parseIsoDate(iso);
                    return `${MONTH_NAMES[monthIndex]?.slice(0, 3)} ${day}`;
                  })
                  .join(", ");

                return (
                  <div
                    key={booking.id}
                    className="min-w-[290px] sm:min-w-[320px] lg:min-w-0 lg:w-full bg-[#faf2f5] border-2 border-[#fcf0f4] drop-shadow-[4px_4px_0px_rgba(0,0,0,0.22)] rounded-[15px] p-2 shrink-0"
                  >
                    <div className="rounded-[7px] border-2 border-[#fadae5] bg-gradient-to-b from-white/70 from-[18%] to-[#fcf0f4]/70 px-5 sm:px-7 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex flex-col gap-1.5 min-w-0">
                        <div className="bg-white inline-block w-fit px-1">
                          <h3 className="font-medium text-[22px] sm:text-[24px] leading-[28px] tracking-[-0.72px] text-[#1b1b1b] truncate">
                            {booking.full_name}
                          </h3>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 text-[15px] text-[#99435c]">
                          <span className="font-light">Submitted at:</span>
                          <span className="font-semibold">
                            {formatSubmittedTime(booking.created_at)}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#99435c]/80">
                          <span className="bg-[#fadae5]/70 px-2 py-0.5 rounded-full font-medium">
                            {dateDays || "No dates"}
                          </span>
                          <span>₱{booking.total_price}</span>
                          {selectedCameraId === "all" && booking.camera_name && (
                            <span className="font-semibold text-[#ef6890]">
                              · {booking.camera_name}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {booking.status === "pending" && (
                          <Button
                            asChild
                            variant="seepia"
                            className="h-[42px] px-5 font-semibold italic text-[20px] tracking-[-0.6px]"
                          >
                            <Link href={`/admin/review/${booking.id}`}>Review</Link>
                          </Button>
                        )}

                        {booking.status === "approved" && (
                          <>
                            <Button
                              type="button"
                              variant="seepia"
                              onClick={() => handleQuickStatusUpdate(booking, "done")}
                              className="h-[38px] px-5 font-semibold text-[15px]"
                            >
                              Done
                            </Button>
                            <Button
                              asChild
                              variant="seepiaFlatOutline"
                              size="sm"
                              className="h-[38px] px-3 text-xs"
                            >
                              <Link href={`/admin/review/${booking.id}`}>View</Link>
                            </Button>
                          </>
                        )}

                        {(booking.status === "done" || booking.status === "rejected") && (
                          <>
                            <Button
                              asChild
                              variant="seepiaFlatOutline"
                              size="sm"
                              className="h-[36px] px-3 text-xs"
                            >
                              <Link href={`/admin/review/${booking.id}`}>View</Link>
                            </Button>
                            <Button
                              type="button"
                              variant="seepiaFlatOutline"
                              size="sm"
                              onClick={() => handleQuickStatusUpdate(booking, "pending")}
                              title="Move back to Pending"
                              className="h-[36px] px-2.5"
                            >
                              <RotateCcw className="size-3.5" />
                            </Button>
                          </>
                        )}

                        {/* CRUD Quick Edit & Delete */}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBooking(booking);
                            setBookingModalOpen(true);
                          }}
                          title="Edit booking"
                          aria-label="Edit booking"
                          className="size-9 rounded-[8px] border border-[#fadae5] bg-white text-[#99435c] hover:bg-[#fcf0f4] hover:border-[#ef6890] flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(booking)}
                          title="Delete booking"
                          aria-label="Delete booking"
                          className="size-9 rounded-[8px] border border-[#fadae5] bg-white text-[#ef326a] hover:bg-[#ef326a] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Mobile Logo at Bottom (matches Figma adming_page__mobile_view 289:927) */}
          <div className="lg:hidden flex justify-center pt-6 pb-4">
            <img
              src="/images/seepia-rental-logo.png"
              alt="Seepia Rentals"
              className="w-[240px] h-auto object-contain"
            />
          </div>
        </div>
      </div>

      {/* Camera CRUD Dialog */}
      <CameraCrudDialog
        open={cameraModalOpen}
        onOpenChange={setCameraModalOpen}
        cameras={cameras}
        onChanged={refreshData}
      />

      {/* Create / Edit Booking Dialog */}
      <BookingFormDialog
        open={bookingModalOpen}
        onOpenChange={setBookingModalOpen}
        cameras={cameras}
        booking={editingBooking}
        defaultCameraId={selectedCameraId === "all" ? cameras[0]?.id : selectedCameraId}
        onSaved={refreshData}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete booking for {deleteTarget?.full_name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This action permanently removes this rental record and frees up its reserved dates.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteBooking}>Delete Booking</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
