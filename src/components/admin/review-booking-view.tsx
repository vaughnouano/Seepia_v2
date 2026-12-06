"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ImageIcon,
  Loader2,
  Pencil,
  Save,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getMonthLabelFromDates, parseIsoDate, TIME_OPTIONS } from "@/lib/utils";
import type {
  Booking,
  BookingStatus,
  Camera,
  FulfillmentMethod,
  ReturnMethod,
} from "@/types/seepia";

const OCCASIONS = ["Birthday", "Travel", "Night Out"] as const;

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-2 py-1">
      <p className="font-medium text-[18px] md:text-[20px] leading-[20px] tracking-[-0.4px] text-[#99435c]">
        {label}
      </p>
      <div className="min-h-[42px] w-full border-b border-[#99435c] px-3.5 py-2.5 text-[16px] text-[#1b1b1b] bg-transparent">
        {value || <span className="text-[#99435c]/40 italic">—</span>}
      </div>
    </div>
  );
}

function StatusCircle({ checked, label }: { checked: boolean; label: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 py-1.5">
      <span
        className={`size-[20px] rounded-full border-2 flex items-center justify-center shrink-0 ${
          checked
            ? "bg-[#ef6890] border-[#ef6890] text-white"
            : "bg-[#fcf0f4] border-[#99435c]"
        }`}
      >
        {checked && <Check className="size-3.5 stroke-[3]" />}
      </span>
      <span className="text-[16px] leading-[18px] text-[#99435c]">{label}</span>
    </div>
  );
}

export function ReviewBookingView({
  initialBooking,
  cameras,
}: {
  initialBooking: Booking;
  cameras: Camera[];
}) {
  const router = useRouter();
  const [booking, setBooking] = useState<Booking>(initialBooking);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Editable fields
  const [fullName, setFullName] = useState(booking.full_name);
  const [dob, setDob] = useState(booking.date_of_birth);
  const [age, setAge] = useState(String(booking.age));
  const [contactNo, setContactNo] = useState(booking.contact_no);
  const [email, setEmail] = useState(booking.email);
  const [cameraId, setCameraId] = useState(booking.camera_id);
  const [datesCsv, setDatesCsv] = useState(booking.rental_dates.join(", "));
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>(booking.fulfillment_method);
  const [address, setAddress] = useState(booking.address);
  const [deliveryTime, setDeliveryTime] = useState(booking.preferred_delivery_time);
  const [returnTime, setReturnTime] = useState(booking.return_time);
  const [returnMethod, setReturnMethod] = useState<ReturnMethod>(booking.return_method);
  const [fb, setFb] = useState(booking.social_facebook);
  const [ig, setIg] = useState(booking.social_instagram);
  const [tt, setTt] = useState(booking.social_tiktok);
  const [otherOccasion, setOtherOccasion] = useState(booking.other_occasion);
  const [adminNotes, setAdminNotes] = useState(booking.admin_notes);

  const monthLabel = getMonthLabelFromDates(booking.rental_dates);

  const handleStatusChange = async (nextStatus: BookingStatus) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, admin_notes: adminNotes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setBooking({ ...booking, status: nextStatus, admin_notes: adminNotes });
      toast.success(
        nextStatus === "approved"
          ? "Booking approved! Dates are now reserved on the calendar."
          : nextStatus === "done"
          ? "Booking marked as Done!"
          : `Booking marked as ${nextStatus}.`
      );
      if (nextStatus === "approved" || nextStatus === "done") {
        router.push("/admin");
        router.refresh();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update status");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdits = async () => {
    const parsedDates = datesCsv
      .split(",")
      .map((s) => s.trim())
      .filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s));
    if (parsedDates.length === 0) {
      toast.error("Provide valid dates in YYYY-MM-DD format.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          camera_id: cameraId,
          rental_dates: parsedDates,
          total_price: booking.price_per_day * parsedDates.length,
          full_name: fullName.trim(),
          date_of_birth: dob,
          age: Number(age) || 18,
          contact_no: contactNo.trim(),
          email: email.trim(),
          fulfillment_method: fulfillment,
          address: address.trim(),
          preferred_delivery_time: deliveryTime,
          return_time: returnTime,
          return_method: returnMethod,
          social_facebook: fb.trim(),
          social_instagram: ig.trim(),
          social_tiktok: tt.trim(),
          other_occasion: otherOccasion.trim(),
          admin_notes: adminNotes.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      const cam = cameras.find((c) => c.id === cameraId);
      setBooking({
        ...booking,
        ...data.booking,
        camera_name: cam?.name ?? booking.camera_name,
      });
      setIsEditing(false);
      toast.success("Booking changes saved!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save edits");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Booking deleted");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete booking");
    }
  };

  const SummaryCard = (
    <div className="rounded-[15px] border-2 border-[#fadae5] bg-gradient-to-b from-white/60 from-[18%] to-[#fcf0f4]/60 px-6 md:px-8 py-6 flex flex-col gap-5 w-full">
      <div className="border-b-2 border-[#fadae5] py-2 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <div className="bg-white inline-block">
            <h2 className="font-extrabold italic text-[26px] md:text-[32px] leading-[36px] tracking-[-0.96px] text-[#1b1b1b]">
              {booking.camera_name}
            </h2>
          </div>
          <Badge variant={booking.status === "approved" ? "soft" : booking.status === "rejected" ? "hot" : "outline"}>
            {booking.status.toUpperCase()}
          </Badge>
        </div>
        <p className="text-[22px] md:text-[24px] leading-[28px] tracking-[-0.72px] text-[#1b1b1b]">
          <span className="font-light">For </span>
          <span className="font-bold">{monthLabel}</span>
        </p>
      </div>

      <div className="border-b-2 border-[#fadae5] pb-5 flex flex-wrap gap-3">
        {booking.rental_dates.map((iso) => (
          <div
            key={iso}
            className="bg-[#fadae5] border-2 border-[#99435c] rounded-[8px] px-4 py-1.5 min-w-[56px] text-center font-bold text-[24px] text-[#99435c]"
          >
            {parseIsoDate(iso).day}
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-b from-[#ef6890] to-[#bf5373] border-2 border-[#ef6890] rounded-[8px] px-7 md:px-10 py-4 flex items-center justify-between text-white">
        <span className="text-[28px] md:text-[32px] font-semibold tracking-[-0.64px]">Price</span>
        <div className="flex flex-col items-end leading-tight">
          <span className="text-[24px] font-bold tracking-[-0.48px]">₱ {booking.price_per_day}</span>
          <span className="text-[14px] font-normal tracking-[-0.28px]">per day</span>
        </div>
      </div>
    </div>
  );

  const AgreementBlock = (
    <div className="flex flex-col gap-3 w-full">
      <div className="flex items-center gap-4 px-2 py-2">
        <img
          src="/icon/section-agreement.svg"
          alt=""
          width={48}
          height={48}
          className="size-[44px] md:size-[48px] shrink-0"
        />
        <h2 className="font-bold text-[26px] md:text-[32px] leading-[32px] tracking-[-0.64px] text-[#ef6890]">
          Agreement &amp; Acknowledgment
        </h2>
      </div>
      <ul className="list-disc pl-6 space-y-3 text-[15px] md:text-[16px] leading-[19px] text-[#99435c] text-justify pr-2">
        <li>I understand that the 50% down payment is non-refundable.</li>
        <li>I am responsible for the equipment during the entire rental period.</li>
        <li>I will return the equipment in the same condition with all accessories included.</li>
        <li>
          If the camera or any accessories are lost, damaged, or beyond repair, I agree to replace
          it with a brand new one of the same model.
        </li>
      </ul>
    </div>
  );

  const ActionControls = (
    <div className="flex flex-col gap-4 w-full">
      {/* Primary Approve / Done CTA matching Figma 232:365 */}
      {booking.status !== "approved" ? (
        <Button
          type="button"
          variant="seepia"
          disabled={saving}
          onClick={() => handleStatusChange("approved")}
          className="h-[64px] w-full text-[24px] font-bold tracking-[-0.48px] gap-4"
        >
          {saving ? (
            <Loader2 className="size-6 animate-spin" />
          ) : (
            <>
              <span>Approve</span>
              <img
                src="/icon/form-approve-icon.svg"
                alt=""
                width={24}
                height={24}
                className="size-6"
              />
            </>
          )}
        </Button>
      ) : (
        <Button
          type="button"
          variant="seepia"
          disabled={saving}
          onClick={() => handleStatusChange("done")}
          className="h-[64px] w-full text-[24px] font-bold tracking-[-0.48px] gap-3"
        >
          <CheckCircle2 className="size-6" />
          <span>Mark as Done</span>
        </Button>
      )}

      {/* Terms checked indicator matching Figma 232:369 */}
      <div className="flex items-center gap-3 px-2 py-2">
        <span className="size-[24px] rounded-[4px] bg-[#ef6890] text-white flex items-center justify-center shrink-0">
          <Check className="size-4 stroke-[3]" />
        </span>
        <p className="text-[14px] leading-[18px] tracking-[-0.28px] text-[#99435c]">
          I have read and agree to{" "}
          <strong className="font-bold">Seepia Rentals&apos; Terms &amp; Conditions.</strong>
        </p>
      </div>

      {/* Extra Admin CRUD actions (Reject / Delete) */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Button
          type="button"
          variant="seepiaFlatOutline"
          size="sm"
          disabled={saving}
          onClick={() => handleStatusChange("rejected")}
          className="h-10"
        >
          <XCircle className="size-4" />
          <span>Reject</span>
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={saving}
          onClick={() => setDeleteOpen(true)}
          className="h-10"
        >
          <Trash2 className="size-4" />
          <span>Delete</span>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fffefe] flex flex-col items-center">
      {/* Top Bar matching Figma 232:255 */}
      <header className="w-full max-w-[1280px] h-[88px] md:h-[116px] flex items-center justify-between px-6 md:px-12">
        <button
          type="button"
          onClick={() => router.push("/admin")}
          className="inline-flex items-center gap-2 text-[#ef6890] text-[20px] md:text-[24px] tracking-[-0.48px] hover:opacity-80 cursor-pointer"
        >
          <ArrowLeft className="size-7" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button
                type="button"
                variant="seepiaFlatOutline"
                size="sm"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
              <Button type="button" variant="seepia" size="sm" disabled={saving} onClick={handleSaveEdits}>
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                <span>Save Changes</span>
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="seepiaOutline"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="h-10 shadow-[2px_4px_0px_0px_#ef6890]"
            >
              <Pencil className="size-4" />
              <span>Edit Form</span>
            </Button>
          )}
        </div>
      </header>

      <main className="w-full max-w-[1032px] px-4 sm:px-6 lg:px-0 pb-24 flex flex-col lg:grid lg:grid-cols-[596px_412px] gap-6 items-stretch">
        {/* Mobile Top Summary */}
        <div className="lg:hidden flex flex-col gap-6">
          {SummaryCard}
          {AgreementBlock}
          <div className="w-full h-[220px] rounded-[12px] overflow-hidden bg-[#fcf0f4]">
            <img
              src="/images/vertical-brand-image-2.jpg"
              alt="Seepia cameras"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* LEFT COLUMN — Filled Renter Form */}
        <div className="flex flex-col gap-6 w-full">
          {/* Renter Information */}
          <section className="flex flex-col gap-2 py-2">
            <div className="flex items-center gap-4 px-2 pb-4 pt-2">
              <img
                src="/icon/section-renter-information.svg"
                alt=""
                width={48}
                height={48}
                className="size-[42px] md:size-[48px] shrink-0"
              />
              <h1 className="font-bold text-[34px] md:text-[48px] leading-[1.05] tracking-[-0.96px] text-[#ef6890]">
                Renter Information
              </h1>
            </div>

            <div className="flex flex-col gap-3 px-2 md:px-6">
              {isEditing ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-[10px] bg-[#fcf0f4] border border-[#fadae5]">
                    <div className="flex flex-col gap-1">
                      <Label className="text-sm">Camera</Label>
                      <Select value={cameraId} onValueChange={setCameraId}>
                        <SelectTrigger className="bg-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {cameras.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <Label className="text-sm">Dates (YYYY-MM-DD, comma-sep)</Label>
                      <Input
                        value={datesCsv}
                        onChange={(e) => setDatesCsv(e.target.value)}
                        className="bg-white"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label>Full Name: *</Label>
                    <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <Label>Date of Birth: *</Label>
                      <Input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
                    </div>
                    <div className="flex flex-col gap-1">
                      <Label>Age *</Label>
                      <Input type="number" value={age} onChange={(e) => setAge(e.target.value)} />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label>Contact no: *</Label>
                    <Input value={contactNo} onChange={(e) => setContactNo(e.target.value)} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label>Email Address: *</Label>
                    <Input value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                </>
              ) : (
                <>
                  <ReadOnlyField label="Full Name: *" value={booking.full_name} />
                  <div className="grid grid-cols-2 gap-4 md:gap-8">
                    <ReadOnlyField label="Date of Birth: *" value={booking.date_of_birth} />
                    <ReadOnlyField label="Age *" value={String(booking.age)} />
                  </div>
                  <ReadOnlyField label="Contact no: *" value={booking.contact_no} />
                  <ReadOnlyField label="Email Address: *" value={booking.email} />
                </>
              )}
            </div>
          </section>

          {/* Delivery / Pickup Section */}
          <section className="flex flex-col gap-5 px-2 md:px-8 py-2">
            <div className="grid grid-cols-2 gap-3.5">
              <Button
                type="button"
                variant={
                  (isEditing ? fulfillment : booking.fulfillment_method) === "delivery"
                    ? "seepiaFlat"
                    : "seepiaFlatOutline"
                }
                size="sm"
                onClick={() => isEditing && setFulfillment("delivery")}
                className="h-[34px] text-[16px]"
              >
                Delivery
              </Button>
              <Button
                type="button"
                variant={
                  (isEditing ? fulfillment : booking.fulfillment_method) === "pickup"
                    ? "seepiaFlat"
                    : "seepiaFlatOutline"
                }
                size="sm"
                onClick={() => isEditing && setFulfillment("pickup")}
                className="h-[34px] text-[16px]"
              >
                Pickup
              </Button>
            </div>

            {isEditing ? (
              <div className="flex flex-col gap-1">
                <Label>
                  {fulfillment === "pickup" ? "Complete address: *" : "Delivery address: *"}
                </Label>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>
            ) : (
              <div>
                <ReadOnlyField
                  label={
                    booking.fulfillment_method === "pickup"
                      ? "Complete address: *"
                      : "Delivery address: *"
                  }
                  value={booking.address}
                />
                <p className="text-[14px] text-[#ef6890] mt-1">
                  should be visible on maxim, angkas, etc.
                </p>
              </div>
            )}

            <div className="rounded-[12px] border-2 border-[#fadae5] p-5 md:p-6 flex flex-col gap-5">
              {isEditing ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <Label className="text-base">Preferred Delivery time</Label>
                    <Select value={deliveryTime} onValueChange={setDeliveryTime}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_OPTIONS.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label className="text-base">Return time</Label>
                    <Select value={returnTime} onValueChange={setReturnTime}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_OPTIONS.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ) : (
                <>
                  {booking.fulfillment_method === "delivery" ? (
                    <ReadOnlyField
                      label="Preferred Delivery time: *"
                      value={booking.preferred_delivery_time}
                    />
                  ) : (
                    <StatusCircle
                      checked={booking.pickup_confirmed}
                      label="Will pick up in Casuntingan, Mandaue"
                    />
                  )}
                  <div>
                    <ReadOnlyField label="Return time" value={booking.return_time} />
                    <div className="text-[14px] text-[#ef6890] mt-2">
                      <p>Rentals are based on 24 hour period</p>
                      <ul className="list-disc pl-5">
                        <li>
                          Late returns incur <strong className="font-bold">100php per hour</strong>
                        </li>
                      </ul>
                    </div>
                  </div>
                </>
              )}

              <div>
                <p className="font-medium text-[18px] md:text-[20px] text-[#99435c] mb-2">
                  Returning of Camera: *
                </p>
                {isEditing ? (
                  <Select
                    value={returnMethod}
                    onValueChange={(v) => setReturnMethod(v as ReturnMethod)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="maxim_angkas">
                        Deliver to Seepia via maxim or angkas
                      </SelectItem>
                      <SelectItem value="personal_casuntingan">
                        Personally deliver it in Casuntingan mandaue
                      </SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <>
                    <StatusCircle
                      checked={booking.return_method === "maxim_angkas"}
                      label={
                        <>
                          Deliver to Seepia via{" "}
                          <strong className="font-bold">maxim or angkas</strong>
                        </>
                      }
                    />
                    <StatusCircle
                      checked={booking.return_method === "personal_casuntingan"}
                      label={
                        <>
                          Personally deliver it in{" "}
                          <strong className="font-bold">Casuntingan mandaue</strong>
                        </>
                      }
                    />
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Socials */}
          <section className="flex flex-col gap-4 py-2">
            <div className="px-3">
              <h2 className="font-semibold text-[30px] md:text-[32px] text-[#ef6890]">Socials</h2>
              <p className="text-[15px] text-[#ef6890]">
                At least <strong className="font-bold">2 required</strong>
              </p>
            </div>
            <div className="flex flex-col gap-3 px-2 md:px-6">
              {isEditing ? (
                <>
                  <div className="flex flex-col gap-1">
                    <Label>Facebook</Label>
                    <Input value={fb} onChange={(e) => setFb(e.target.value)} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label>Instagram</Label>
                    <Input value={ig} onChange={(e) => setIg(e.target.value)} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Label>Tiktok</Label>
                    <Input value={tt} onChange={(e) => setTt(e.target.value)} />
                  </div>
                </>
              ) : (
                <>
                  <ReadOnlyField label="Facebook" value={booking.social_facebook} />
                  <ReadOnlyField label="Instagram" value={booking.social_instagram} />
                  <ReadOnlyField label="Tiktok" value={booking.social_tiktok} />
                </>
              )}
            </div>
          </section>

          {/* I'm renting for */}
          <section className="flex flex-col gap-3 py-2">
            <h2 className="px-3 font-semibold text-[30px] md:text-[32px] text-[#ef6890]">
              I&apos;m renting for:
            </h2>
            <div className="px-4 md:px-8 flex flex-col gap-1">
              {OCCASIONS.map((occ) => (
                <StatusCircle
                  key={occ}
                  checked={booking.renting_for.includes(occ)}
                  label={occ}
                />
              ))}
              {isEditing ? (
                <div className="pt-2 flex flex-col gap-1">
                  <Label className="text-base">Other Special Occasions:</Label>
                  <Input
                    value={otherOccasion}
                    onChange={(e) => setOtherOccasion(e.target.value)}
                  />
                </div>
              ) : (
                <ReadOnlyField label="Other Special Occasions:" value={booking.other_occasion} />
              )}
            </div>
          </section>

          {/* For our IG */}
          <section className="flex flex-col gap-3 py-2">
            <div className="px-3">
              <h2 className="font-semibold text-[30px] md:text-[32px] text-[#ef6890]">
                For our IG
              </h2>
              <p className="text-[15px] text-[#ef6890]">
                Would you allow us to share your photos/videos on our page and social media?
              </p>
            </div>
            <div className="px-4 md:px-6 flex flex-col gap-1">
              <StatusCircle
                checked={booking.allow_ig_share}
                label="Yes, you may share them"
              />
              <div className="pl-3 mb-1">
                <div className="border-l-2 border-[#99435c] pl-4">
                  <p className="font-light italic text-[14px] leading-[17px] text-[#ef6890]">
                    Please leave the photos/videos that you want us to share on the camera upon
                    return. We&apos;ll save them ourselves to keep the original quality
                  </p>
                </div>
              </div>
              <StatusCircle
                checked={!booking.allow_ig_share}
                label="No, I prefer to keep them private"
              />
            </div>
          </section>

          {/* Selfie with Valid ID */}
          <section className="flex flex-col gap-3 py-2">
            <div className="px-3 flex flex-col gap-2">
              <div className="flex items-center gap-4">
                <img
                  src="/icon/section-id.svg"
                  alt=""
                  width={40}
                  height={40}
                  className="size-[40px] shrink-0"
                />
                <h2 className="font-bold text-[30px] md:text-[36px] text-[#ef6890]">
                  Selfie with Valid ID
                </h2>
              </div>
              <p className="text-[15px] text-[#ef6890]">
                Must be (such as National ID, Passport, Driver&apos;s License). For 18 below, use
                parents&apos; ID if none
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 px-2 md:px-6">
              {[
                { label: "Valid ID", url: booking.id_only_url },
                { label: "Selfie with ID", url: booking.selfie_with_id_url },
              ].map((doc) => (
                <div
                  key={doc.label}
                  onClick={() => doc.url && setLightboxUrl(doc.url)}
                  className={`h-[155px] rounded-[6px] border border-dashed border-[#99435c] bg-[#fcf0f4] overflow-hidden flex flex-col items-center justify-center ${
                    doc.url ? "cursor-zoom-in" : ""
                  }`}
                >
                  {doc.url ? (
                    <img
                      src={doc.url}
                      alt={doc.label}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-[#99435c]/60 text-sm">
                      <ImageIcon className="size-7" />
                      <span>No {doc.label} uploaded</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Signature */}
          <section className="flex flex-col gap-3 py-2">
            <div className="flex items-center gap-4 px-3">
              <img
                src="/icon/section-pen-signature.svg"
                alt=""
                width={40}
                height={40}
                className="size-[40px] shrink-0"
              />
              <h2 className="font-bold text-[30px] md:text-[36px] text-[#ef6890]">Signature</h2>
            </div>
            <div className="px-2 md:px-6">
              <div
                onClick={() => booking.signature_url && setLightboxUrl(booking.signature_url)}
                className={`h-[155px] rounded-[6px] border border-dashed border-[#99435c] bg-[#fcf0f4] overflow-hidden flex flex-col items-center justify-center ${
                  booking.signature_url ? "cursor-zoom-in" : ""
                }`}
              >
                {booking.signature_url ? (
                  <img
                    src={booking.signature_url}
                    alt="Renter signature"
                    className="w-full h-full object-contain bg-white"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-[#99435c]/60 text-sm">
                    <ImageIcon className="size-7" />
                    <span>No signature image uploaded</span>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Admin Notes */}
          <section className="flex flex-col gap-2 px-2 md:px-6 pt-2">
            <Label htmlFor="admin-notes">Admin Verification Notes</Label>
            <Textarea
              id="admin-notes"
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Add verification notes, payment ref, accessories checklist..."
            />
          </section>

          {/* Mobile Actions */}
          <div className="lg:hidden px-2 pt-4">{ActionControls}</div>
        </div>

        {/* RIGHT COLUMN (Desktop 412px matching Figma 232:338) */}
        <aside className="hidden lg:flex flex-col gap-6 w-[412px]">
          {SummaryCard}
          <div className="flex-1 flex flex-col justify-between gap-10 py-3">
            {AgreementBlock}
            <div className="flex-1 min-h-[520px] px-3">
              <div className="w-full h-full rounded-[12px] overflow-hidden bg-[#fcf0f4]">
                <img
                  src="/images/vertical-brand-image.jpg"
                  alt="Seepia cameras showcase"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            {ActionControls}
          </div>
        </aside>
      </main>

      {/* Document Zoom Lightbox */}
      <Dialog open={Boolean(lightboxUrl)} onOpenChange={(o) => !o && setLightboxUrl(null)}>
        <DialogContent className="max-w-3xl p-3">
          <DialogTitle className="sr-only">Uploaded Document Preview</DialogTitle>
          {lightboxUrl && (
            <img
              src={lightboxUrl}
              alt="Full document preview"
              className="w-full max-h-[80vh] object-contain rounded-[12px]"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete booking for {booking.full_name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently deletes the booking and cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete Booking</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
