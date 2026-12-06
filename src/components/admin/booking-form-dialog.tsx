"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { formatIsoDate, getRateForTier, TIME_OPTIONS } from "@/lib/utils";
import type {
  Booking,
  BookingStatus,
  Camera,
  DurationTier,
  FulfillmentMethod,
  ReturnMethod,
} from "@/types/seepia";

export function BookingFormDialog({
  open,
  onOpenChange,
  cameras,
  booking,
  defaultCameraId,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cameras: Camera[];
  booking?: Booking | null;
  defaultCameraId?: string;
  onSaved: () => Promise<void>;
}) {
  const isEdit = Boolean(booking);
  const [saving, setSaving] = useState(false);

  const [cameraId, setCameraId] = useState("");
  const [status, setStatus] = useState<BookingStatus>("pending");
  const [datesCsv, setDatesCsv] = useState("2026-07-12, 2026-07-13");
  const [durationTier, setDurationTier] = useState<DurationTier>("1-2");
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("2001-01-01");
  const [age, setAge] = useState("25");
  const [contactNo, setContactNo] = useState("");
  const [email, setEmail] = useState("");
  const [fulfillmentMethod, setFulfillmentMethod] = useState<FulfillmentMethod>("delivery");
  const [address, setAddress] = useState("");
  const [preferredDeliveryTime, setPreferredDeliveryTime] = useState("3:00 PM");
  const [returnTime, setReturnTime] = useState("3:00 PM");
  const [returnMethod, setReturnMethod] = useState<ReturnMethod>("maxim_angkas");
  const [socialFacebook, setSocialFacebook] = useState("");
  const [socialInstagram, setSocialInstagram] = useState("");
  const [socialTiktok, setSocialTiktok] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  useEffect(() => {
    if (booking) {
      setCameraId(booking.camera_id);
      setStatus(booking.status);
      setDatesCsv(booking.rental_dates.join(", "));
      setDurationTier(booking.duration_tier);
      setFullName(booking.full_name);
      setDateOfBirth(booking.date_of_birth || "");
      setAge(String(booking.age || 18));
      setContactNo(booking.contact_no || "");
      setEmail(booking.email || "");
      setFulfillmentMethod(booking.fulfillment_method);
      setAddress(booking.address || "");
      setPreferredDeliveryTime(booking.preferred_delivery_time || "3:00 PM");
      setReturnTime(booking.return_time || "3:00 PM");
      setReturnMethod(booking.return_method);
      setSocialFacebook(booking.social_facebook || "");
      setSocialInstagram(booking.social_instagram || "");
      setSocialTiktok(booking.social_tiktok || "");
      setAdminNotes(booking.admin_notes || "");
    } else {
      setCameraId(defaultCameraId || cameras[0]?.id || "");
      setStatus("pending");
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      setDatesCsv(
        `${formatIsoDate(today.getFullYear(), today.getMonth(), today.getDate())}, ${formatIsoDate(
          tomorrow.getFullYear(),
          tomorrow.getMonth(),
          tomorrow.getDate()
        )}`
      );
      setDurationTier("1-2");
      setFullName("");
      setDateOfBirth("2001-01-01");
      setAge("25");
      setContactNo("");
      setEmail("");
      setFulfillmentMethod("delivery");
      setAddress("");
      setPreferredDeliveryTime("3:00 PM");
      setReturnTime("3:00 PM");
      setReturnMethod("maxim_angkas");
      setSocialFacebook("");
      setSocialInstagram("");
      setSocialTiktok("");
      setAdminNotes("");
    }
  }, [booking, defaultCameraId, cameras, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const dates = datesCsv
      .split(",")
      .map((s) => s.trim())
      .filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s));

    if (dates.length === 0) {
      toast.error("Enter at least one valid date in YYYY-MM-DD format (comma-separated).");
      return;
    }

    const cam = cameras.find((c) => c.id === cameraId) ?? cameras[0];
    const rate = cam ? getRateForTier(cam, durationTier) : 500;

    setSaving(true);
    try {
      const payload = {
        camera_id: cameraId,
        status,
        rental_dates: dates,
        duration_tier: durationTier,
        price_per_day: rate,
        total_price: rate * dates.length,
        full_name: fullName.trim(),
        date_of_birth: dateOfBirth,
        age: Number(age) || 18,
        contact_no: contactNo.trim(),
        email: email.trim(),
        fulfillment_method: fulfillmentMethod,
        address: address.trim(),
        preferred_delivery_time: fulfillmentMethod === "delivery" ? preferredDeliveryTime : "",
        pickup_confirmed: fulfillmentMethod === "pickup",
        return_time: returnTime,
        return_method: returnMethod,
        social_facebook: socialFacebook.trim(),
        social_instagram: socialInstagram.trim(),
        social_tiktok: socialTiktok.trim(),
        agreed_terms: true,
        admin_notes: adminNotes.trim(),
      };

      const url = booking ? `/api/bookings/${booking.id}` : "/api/bookings";
      const method = booking ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save booking");

      toast.success(isEdit ? "Booking updated!" : "Booking created!");
      await onSaved();
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save booking");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? `Edit Booking — ${booking?.full_name}` : "New Booking"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update renter details, rental dates, camera, or booking status."
              : "Manually create a walk-in or direct reservation."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Camera *</Label>
              <Select value={cameraId} onValueChange={setCameraId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose camera" />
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

            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as BookingStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Duration Tier</Label>
              <Select value={durationTier} onValueChange={(v) => setDurationTier(v as DurationTier)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-2">1-2 Day</SelectItem>
                  <SelectItem value="3-4">3-4 Days</SelectItem>
                  <SelectItem value="custom">Custom (4+)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">Rental Dates (comma-separated YYYY-MM-DD) *</Label>
            <Input
              required
              value={datesCsv}
              onChange={(e) => setDatesCsv(e.target.value)}
              placeholder="2026-07-12, 2026-07-13"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Full Name *</Label>
              <Input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane M. Doe"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Email Address *</Label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="janedoe@gmail.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Contact No *</Label>
              <Input
                required
                value={contactNo}
                onChange={(e) => setContactNo(e.target.value)}
                placeholder="09XXXXXXXXX"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Date of Birth</Label>
              <Input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Age</Label>
              <Input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Fulfillment</Label>
              <Select
                value={fulfillmentMethod}
                onValueChange={(v) => setFulfillmentMethod(v as FulfillmentMethod)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="delivery">Delivery</SelectItem>
                  <SelectItem value="pickup">Pickup (Casuntingan)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Return Method</Label>
              <Select value={returnMethod} onValueChange={(v) => setReturnMethod(v as ReturnMethod)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="maxim_angkas">Via Maxim / Angkas</SelectItem>
                  <SelectItem value="personal_casuntingan">Personal (Casuntingan)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">Address *</Label>
            <Input
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Mandaue City"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Delivery / Pickup Time</Label>
              <Select value={preferredDeliveryTime} onValueChange={setPreferredDeliveryTime}>
                <SelectTrigger>
                  <SelectValue />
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
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Return Time</Label>
              <Select value={returnTime} onValueChange={setReturnTime}>
                <SelectTrigger>
                  <SelectValue />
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Facebook</Label>
              <Input
                value={socialFacebook}
                onChange={(e) => setSocialFacebook(e.target.value)}
                placeholder="facebook.com/..."
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">Instagram</Label>
              <Input
                value={socialInstagram}
                onChange={(e) => setSocialInstagram(e.target.value)}
                placeholder="instagram.com/..."
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-sm">TikTok</Label>
              <Input
                value={socialTiktok}
                onChange={(e) => setSocialTiktok(e.target.value)}
                placeholder="@..."
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-sm">Admin Notes</Label>
            <Textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Down payment reference, ID notes, accessories checked..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-[#fadae5]">
            <Button
              type="button"
              variant="seepiaFlatOutline"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="seepia" size="sm" disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : null}
              <span>{isEdit ? "Update Booking" : "Create Booking"}</span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
