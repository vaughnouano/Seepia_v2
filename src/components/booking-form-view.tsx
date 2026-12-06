"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, CheckCircle2, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  calculateAgeFromDob,
  formatIsoDate,
  getMonthLabelFromDates,
  getRateForTier,
  parseIsoDate,
  TIME_OPTIONS,
} from "@/lib/utils";
import type {
  BookingDraft,
  Camera,
  DurationTier,
  FulfillmentMethod,
  ReturnMethod,
} from "@/types/seepia";

const DRAFT_KEY = "seepia_booking_draft";
const OCCASION_OPTIONS = ["Birthday", "Travel", "Night Out"] as const;

function CircleCheckOption({
  checked,
  onClick,
  children,
}: {
  checked: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 w-full text-left py-1.5 px-0.5 cursor-pointer group"
    >
      <span
        className={`size-[20px] rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
          checked
            ? "bg-[#ef6890] border-[#ef6890] text-white"
            : "bg-[#fcf0f4] border-[#99435c] group-hover:border-[#ef6890]"
        }`}
      >
        {checked && <Check className="size-3.5 stroke-[3]" />}
      </span>
      <span className="text-[16px] leading-[18px] text-[#99435c]">{children}</span>
    </button>
  );
}

function ImageUploadBox({
  labelTop,
  labelBottom,
  singleLabel,
  value,
  uploading,
  onSelectFile,
  onClear,
}: {
  labelTop?: string;
  labelBottom?: string;
  singleLabel?: string;
  value: string;
  uploading: boolean;
  onSelectFile: (file: File) => void;
  onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="relative flex-1 min-w-0">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onSelectFile(f);
          e.target.value = "";
        }}
      />
      <div
        onClick={() => !uploading && inputRef.current?.click()}
        className="bg-[#fcf0f4] border border-dashed border-[#99435c] rounded-[4px] h-[143px] w-full flex flex-col items-center justify-center overflow-hidden relative cursor-pointer hover:bg-[#fadae5]/40 transition-colors"
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-2 text-[#99435c]">
            <Loader2 className="size-6 animate-spin text-[#ef6890]" />
            <span className="text-sm font-medium">Uploading...</span>
          </div>
        ) : value ? (
          <>
            <img
              src={value}
              alt="Uploaded document"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClear();
              }}
              aria-label="Remove uploaded image"
              className="absolute top-2 right-2 size-7 rounded-full bg-[#ef6890] text-white flex items-center justify-center shadow cursor-pointer hover:brightness-110"
            >
              <X className="size-4" />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-center px-4 text-[#99435c]">
            {singleLabel ? (
              <p className="font-bold text-[18px] md:text-[20px] leading-[22px] tracking-[-0.4px]">
                {singleLabel}
              </p>
            ) : (
              <div className="text-[18px] md:text-[20px] leading-[24px] tracking-[-0.4px]">
                <p className="font-normal">{labelTop}</p>
                <p className="font-bold">{labelBottom}</p>
              </div>
            )}
            <Upload className="size-4 mt-1.5 opacity-60" />
          </div>
        )}
      </div>
    </div>
  );
}

export function BookingFormView({
  cameras,
  initialCameraSlug,
  initialTier,
  initialDates,
}: {
  cameras: Camera[];
  initialCameraSlug?: string;
  initialTier?: DurationTier;
  initialDates?: string[];
}) {
  const router = useRouter();

  const [selectedCamera, setSelectedCamera] = useState<Camera>(
    () =>
      cameras.find((c) => c.slug === initialCameraSlug) ?? cameras[0]
  );
  const [durationTier, setDurationTier] = useState<DurationTier>(initialTier ?? "1-2");
  const [rentalDates, setRentalDates] = useState<string[]>(() => {
    if (initialDates && initialDates.length > 0) return initialDates;
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    return [
      formatIsoDate(today.getFullYear(), today.getMonth(), today.getDate()),
      formatIsoDate(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate()),
    ];
  });

  // Renter fields
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [age, setAge] = useState("");
  const [contactNo, setContactNo] = useState("");
  const [email, setEmail] = useState("");

  // Delivery / Pickup (Figma Frame 66)
  const [fulfillmentMethod, setFulfillmentMethod] = useState<FulfillmentMethod>("delivery");
  const [address, setAddress] = useState("");
  const [preferredDeliveryTime, setPreferredDeliveryTime] = useState("");
  const [pickupConfirmed, setPickupConfirmed] = useState(false);
  const [returnTime, setReturnTime] = useState("");
  const [returnMethod, setReturnMethod] = useState<ReturnMethod>("maxim_angkas");

  // Socials
  const [socialFacebook, setSocialFacebook] = useState("");
  const [socialInstagram, setSocialInstagram] = useState("");
  const [socialTiktok, setSocialTiktok] = useState("");

  // Renting for & IG
  const [rentingFor, setRentingFor] = useState<string[]>([]);
  const [otherOccasion, setOtherOccasion] = useState("");
  const [allowIgShare, setAllowIgShare] = useState<boolean | null>(null);

  // Uploads
  const [idOnlyUrl, setIdOnlyUrl] = useState("");
  const [selfieWithIdUrl, setSelfieWithIdUrl] = useState("");
  const [signatureUrl, setSignatureUrl] = useState("");
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  // Terms & Submission
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  // Hydrate draft from sessionStorage (preserves state across /terms navigation!)
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as Partial<BookingDraft>;
      if (!initialCameraSlug && draft.cameraSlug) {
        const found = cameras.find((c) => c.slug === draft.cameraSlug);
        if (found) setSelectedCamera(found);
      }
      if (!initialTier && draft.durationTier) setDurationTier(draft.durationTier);
      if ((!initialDates || initialDates.length === 0) && draft.rentalDates?.length) {
        setRentalDates(draft.rentalDates);
      }
      if (draft.fullName) setFullName(draft.fullName);
      if (draft.dateOfBirth) setDateOfBirth(draft.dateOfBirth);
      if (draft.age) setAge(draft.age);
      if (draft.contactNo) setContactNo(draft.contactNo);
      if (draft.email) setEmail(draft.email);
      if (draft.fulfillmentMethod) setFulfillmentMethod(draft.fulfillmentMethod);
      if (draft.address) setAddress(draft.address);
      if (draft.preferredDeliveryTime) setPreferredDeliveryTime(draft.preferredDeliveryTime);
      if (draft.pickupConfirmed !== undefined) setPickupConfirmed(draft.pickupConfirmed);
      if (draft.returnTime) setReturnTime(draft.returnTime);
      if (draft.returnMethod) setReturnMethod(draft.returnMethod);
      if (draft.socialFacebook) setSocialFacebook(draft.socialFacebook);
      if (draft.socialInstagram) setSocialInstagram(draft.socialInstagram);
      if (draft.socialTiktok) setSocialTiktok(draft.socialTiktok);
      if (draft.rentingFor) setRentingFor(draft.rentingFor);
      if (draft.otherOccasion) setOtherOccasion(draft.otherOccasion);
      if (draft.allowIgShare !== undefined) setAllowIgShare(draft.allowIgShare);
      if (draft.idOnlyUrl) setIdOnlyUrl(draft.idOnlyUrl);
      if (draft.selfieWithIdUrl) setSelfieWithIdUrl(draft.selfieWithIdUrl);
      if (draft.signatureUrl) setSignatureUrl(draft.signatureUrl);
      if (draft.agreedTerms !== undefined) setAgreedTerms(draft.agreedTerms);
    } catch {
      // ignore parse errors
    }
  }, [cameras, initialCameraSlug, initialTier, initialDates]);

  const ratePerDay = useMemo(() => {
    if (!selectedCamera) return 500;
    return getRateForTier(selectedCamera, durationTier);
  }, [selectedCamera, durationTier]);

  const monthLabel = useMemo(() => getMonthLabelFromDates(rentalDates), [rentalDates]);

  const persistDraft = () => {
    try {
      const draft: BookingDraft = {
        cameraId: selectedCamera.id,
        cameraSlug: selectedCamera.slug,
        cameraName: selectedCamera.name,
        durationTier,
        pricePerDay: ratePerDay,
        rentalDates,
        fullName,
        dateOfBirth,
        age,
        contactNo,
        email,
        fulfillmentMethod,
        address,
        preferredDeliveryTime,
        pickupConfirmed,
        returnTime,
        returnMethod,
        socialFacebook,
        socialInstagram,
        socialTiktok,
        rentingFor,
        otherOccasion,
        allowIgShare,
        idOnlyUrl,
        selfieWithIdUrl,
        signatureUrl,
        agreedTerms,
      };
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // ignore
    }
  };

  const handleDobChange = (val: string) => {
    setDateOfBirth(val);
    const computed = calculateAgeFromDob(val);
    if (computed !== null) {
      setAge(String(computed));
    }
  };

  const toggleOccasion = (occ: string) => {
    setRentingFor((prev) =>
      prev.includes(occ) ? prev.filter((item) => item !== occ) : [...prev, occ]
    );
  };

  const handleUpload = async (
    file: File,
    slot: "id_only" | "selfie" | "signature"
  ) => {
    setUploadingSlot(slot);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", slot);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");

      if (slot === "id_only") setIdOnlyUrl(data.url);
      if (slot === "selfie") setSelfieWithIdUrl(data.url);
      if (slot === "signature") setSignatureUrl(data.url);
      toast.success("Image uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not upload image");
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedTerms) {
      toast.error(
        "Please click the Terms & Conditions checkbox and press Agree on the T&C page before submitting."
      );
      return;
    }
    if (!fullName.trim() || !dateOfBirth.trim() || !contactNo.trim() || !email.trim()) {
      toast.error("Please fill in all required Renter Information fields.");
      return;
    }
    if (!address.trim()) {
      toast.error("Please enter your address.");
      return;
    }
    if (fulfillmentMethod === "delivery" && !preferredDeliveryTime) {
      toast.error("Please select your Preferred Delivery time.");
      return;
    }
    if (fulfillmentMethod === "pickup" && !pickupConfirmed) {
      toast.error("Please confirm pickup in Casuntingan, Mandaue.");
      return;
    }
    const socialsFilled = [socialFacebook, socialInstagram, socialTiktok].filter(
      (s) => s.trim().length > 0
    ).length;
    if (socialsFilled < 2) {
      toast.error("Please provide at least 2 active social media accounts for verification.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          camera_id: selectedCamera.id,
          rental_dates: rentalDates,
          duration_tier: durationTier,
          price_per_day: ratePerDay,
          total_price: ratePerDay * Math.max(1, rentalDates.length),
          full_name: fullName.trim(),
          date_of_birth: dateOfBirth.trim(),
          age: Number(age) || 18,
          contact_no: contactNo.trim(),
          email: email.trim(),
          fulfillment_method: fulfillmentMethod,
          address: address.trim(),
          preferred_delivery_time: preferredDeliveryTime,
          pickup_confirmed: pickupConfirmed,
          return_time: returnTime || preferredDeliveryTime || "9:00 AM",
          return_method: returnMethod,
          social_facebook: socialFacebook.trim(),
          social_instagram: socialInstagram.trim(),
          social_tiktok: socialTiktok.trim(),
          renting_for: rentingFor,
          other_occasion: otherOccasion.trim(),
          allow_ig_share: Boolean(allowIgShare),
          id_only_url: idOnlyUrl,
          selfie_with_id_url: selfieWithIdUrl,
          signature_url: signatureUrl,
          agreed_terms: agreedTerms,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit booking");

      sessionStorage.removeItem(DRAFT_KEY);
      setSubmittedId(data.booking?.id ?? "submitted");
      toast.success("Booking submitted! We'll review your request shortly.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit booking");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <main className="seepia-home-bg min-h-screen flex items-center justify-center p-6">
        <div className="bg-white rounded-[32px] p-3 max-w-lg w-full">
          <div className="rounded-[20px] border-2 border-[#fadae5] bg-gradient-to-b from-white to-[#fcf0f4] p-8 md:p-10 text-center flex flex-col items-center gap-5 drop-shadow-[3px_4px_0px_rgba(0,0,0,0.18)]">
            <div className="size-16 rounded-full bg-[#fadae5] flex items-center justify-center text-[#ef6890]">
              <CheckCircle2 className="size-10" />
            </div>
            <h1 className="font-bold text-[32px] leading-tight tracking-[-0.64px] text-[#ef6890]">
              Booking Submitted!
            </h1>
            <p className="text-[16px] text-[#99435c] leading-relaxed">
              Thank you, <strong className="font-semibold">{fullName}</strong>! Your reservation
              request for{" "}
              <strong className="font-bold italic text-[#1b1b1b]">{selectedCamera.name}</strong>{" "}
              ({monthLabel}{" "}
              {rentalDates.map((d) => parseIsoDate(d).day).join(", ")}) is now pending admin
              verification.
            </p>
            <div className="w-full rounded-[12px] bg-[#fcf0f4] border border-[#fadae5] p-4 text-sm text-[#99435c] flex flex-col gap-1">
              <div className="flex justify-between">
                <span>Rate</span>
                <span className="font-semibold">
                  ₱{ratePerDay} × {rentalDates.length} day{rentalDates.length > 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#ef6890] pt-1 border-t border-[#fadae5]">
                <span>Estimated Rental Total</span>
                <span>₱{ratePerDay * Math.max(1, rentalDates.length)}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full pt-2">
              <Button asChild variant="seepia" className="flex-1">
                <Link href="/">Back to Home</Link>
              </Button>
              <Button asChild variant="seepiaOutline" className="flex-1">
                <Link href="/book">Book Another</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  // Shared Booking Summary Card (Figma 207:705)
  const SummaryCard = (
    <div className="rounded-[15px] border-2 border-[#fadae5] bg-gradient-to-b from-white/60 from-[18%] to-[#fcf0f4]/60 px-6 md:px-8 py-6 flex flex-col gap-5 w-full">
      <div className="border-b-2 border-[#fadae5] py-2 flex flex-col gap-1">
        <div className="bg-white inline-block w-fit">
          <h2 className="font-extrabold italic text-[28px] md:text-[32px] leading-[36px] tracking-[-0.96px] text-[#1b1b1b]">
            {selectedCamera?.name ?? "G7X - Mark III"}
          </h2>
        </div>
        <p className="text-[22px] md:text-[24px] leading-[28px] tracking-[-0.72px] text-[#1b1b1b]">
          <span className="font-light">For </span>
          <span className="font-bold">{monthLabel}</span>
        </p>
      </div>

      {/* Selected Day Chips */}
      <div className="border-b-2 border-[#fadae5] pb-5 flex flex-wrap gap-3">
        {rentalDates.map((iso) => {
          const { day } = parseIsoDate(iso);
          return (
            <div
              key={iso}
              className="bg-[#fadae5] border-2 border-[#99435c] rounded-[8px] px-4 py-1.5 min-w-[56px] text-center font-bold text-[24px] text-[#99435c]"
            >
              {day}
            </div>
          );
        })}
      </div>

      {/* Price Pill */}
      <div className="bg-gradient-to-b from-[#ef6890] to-[#bf5373] border-2 border-[#ef6890] rounded-[8px] px-7 md:px-10 py-4 flex items-center justify-between text-white">
        <span className="text-[28px] md:text-[32px] font-semibold tracking-[-0.64px]">
          Price
        </span>
        <div className="flex flex-col items-end leading-tight">
          <span className="text-[24px] font-bold tracking-[-0.48px]">₱ {ratePerDay}</span>
          <span className="text-[14px] font-normal tracking-[-0.28px]">per day</span>
        </div>
      </div>
    </div>
  );

  // Shared Agreement & Acknowledgment Block (Figma 207:755)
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

  const handleOpenTerms = () => {
    persistDraft();
    router.push("/terms");
  };

  // Shared Submit + Terms Block (Figma 254:1072)
  const SubmitAndTermsBlock = (
    <div className="flex flex-col-reverse lg:flex-col gap-4 w-full">
      <button
        type="submit"
        disabled={submitting}
        aria-disabled={!agreedTerms}
        className={`h-[64px] w-full rounded-[8px] border-2 flex items-center justify-center gap-4 text-[24px] font-bold tracking-[-0.48px] text-white transition-all ${
          agreedTerms
            ? "bg-gradient-to-b from-[#ef6890] to-[#bf5373] border-[#ef6890] shadow-[3px_6px_0px_0px_#803d50] hover:brightness-105 active:translate-y-[2px] cursor-pointer"
            : "bg-gradient-to-b from-[#b5a9ad] to-[#8f8387] border-[#a5999d] opacity-85 cursor-not-allowed"
        }`}
      >
        {submitting ? (
          <>
            <Loader2 className="size-6 animate-spin" />
            <span>Submitting...</span>
          </>
        ) : (
          <>
            <span>Submit Form</span>
            <img
              src="/icon/paper-airplane-icon-svg.svg"
              alt=""
              width={24}
              height={24}
              className="size-6"
            />
          </>
        )}
      </button>

      <div className="flex items-center gap-3 px-2 py-2">
        <Checkbox
          id="agree-terms"
          checked={agreedTerms}
          onCheckedChange={(checked) => {
            if (checked) {
              handleOpenTerms();
            } else {
              setAgreedTerms(false);
            }
          }}
        />
        <label
          htmlFor="agree-terms"
          onClick={(e) => {
            if (!agreedTerms) {
              e.preventDefault();
              handleOpenTerms();
            }
          }}
          className="text-[14px] leading-[18px] tracking-[-0.28px] text-[#99435c] cursor-pointer"
        >
          I have read and agree to{" "}
          <Link
            href="/terms"
            onClick={(e) => {
              e.stopPropagation();
              persistDraft();
            }}
            className="font-bold underline decoration-[#ef6890] hover:text-[#ef6890]"
          >
            Seepia Rentals&apos; Terms &amp; Conditions.
          </Link>
        </label>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fffefe] flex flex-col items-center">
      {/* Top Bar matching Figma 214:234 */}
      <header className="w-full h-[84px] md:h-[116px] flex items-center justify-between px-6 md:px-12">
        <button
          type="button"
          onClick={() => {
            persistDraft();
            router.push(`/book?camera=${encodeURIComponent(selectedCamera?.slug || "")}`);
          }}
          className="inline-flex items-center gap-2 text-[#ef6890] text-[20px] md:text-[24px] tracking-[-0.48px] hover:opacity-80 transition-opacity cursor-pointer"
        >
          <ArrowLeft className="size-7" />
          <span>Back</span>
        </button>
      </header>

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[1032px] px-4 sm:px-6 lg:px-0 pb-24 flex flex-col lg:grid lg:grid-cols-[596px_412px] gap-6 items-stretch"
      >
        {/* MOBILE TOP SECTION (matches form_page__mobile-view: Summary + Agreement + Banner Image) */}
        <div className="lg:hidden flex flex-col gap-6">
          {SummaryCard}
          {AgreementBlock}
          <div className="w-full h-[230px] rounded-[12px] overflow-hidden bg-[#fcf0f4]">
            <img
              src="/images/vertical-brand-image-2.jpg"
              alt="Seepia cameras collage"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* LEFT COLUMN — Main Form Fields (596px on desktop) */}
        <div className="flex flex-col gap-6 w-full">
          {/* 1. Renter Information */}
          <section className="flex flex-col gap-1 py-2">
            <div className="flex items-center gap-4 px-2 pb-5 pt-2">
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
              <div className="flex flex-col gap-2 py-1">
                <Label htmlFor="full-name">Full Name: *</Label>
                <Input
                  id="full-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jane M. Doe"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 md:gap-8 py-1">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="dob">Date of Birth: *</Label>
                  <Input
                    id="dob"
                    type="date"
                    required
                    value={dateOfBirth}
                    onChange={(e) => handleDobChange(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="age">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    min={15}
                    max={100}
                    required
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="25"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2 py-1">
                <Label htmlFor="contact-no">Contact no: *</Label>
                <Input
                  id="contact-no"
                  type="tel"
                  required
                  value={contactNo}
                  onChange={(e) => setContactNo(e.target.value)}
                  placeholder="09XXXXXXXXX"
                />
              </div>

              <div className="flex flex-col gap-2 py-1">
                <Label htmlFor="email">Email Address: *</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="janedoe@gmail.com"
                />
              </div>
            </div>
          </section>

          {/* 2. Delivery / Pickup Toggle Component (exact match to Figma Frame 66) */}
          <section className="flex flex-col gap-6 px-2 md:px-8 py-4">
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3.5 py-2">
                <Button
                  type="button"
                  variant={fulfillmentMethod === "delivery" ? "seepia" : "seepiaOutline"}
                  size="sm"
                  onClick={() => setFulfillmentMethod("delivery")}
                  className="h-[36px] text-[16px]"
                >
                  Delivery
                </Button>
                <Button
                  type="button"
                  variant={fulfillmentMethod === "pickup" ? "seepia" : "seepiaOutline"}
                  size="sm"
                  onClick={() => setFulfillmentMethod("pickup")}
                  className="h-[36px] text-[16px]"
                >
                  Pickup
                </Button>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="address">
                  {fulfillmentMethod === "pickup" ? "Complete address: *" : "Delivery address: *"}
                </Label>
                <Input
                  id="address"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Landmark, Street, City"
                />
                <p className="text-[15px] text-[#ef6890] tracking-[-0.3px]">
                  should be visible on maxim, angkas, etc.
                </p>
              </div>
            </div>

            <div className="rounded-[12px] border-2 border-[#fadae5] p-5 md:p-6 flex flex-col gap-6">
              {fulfillmentMethod === "delivery" ? (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <Label>Preferred Delivery time: *</Label>
                    <Select
                      value={preferredDeliveryTime}
                      onValueChange={(val) => {
                        setPreferredDeliveryTime(val);
                        if (!returnTime) setReturnTime(val);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select delivery time" />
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

                  <div className="flex flex-col gap-2">
                    <Label>Return time</Label>
                    <Select value={returnTime} onValueChange={setReturnTime}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select return time" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_OPTIONS.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="text-[15px] text-[#ef6890] tracking-[-0.3px] leading-[20px]">
                      <p>
                        Rentals are based on <strong className="font-bold">24 hour period</strong>
                      </p>
                      <ul className="list-disc pl-5">
                        <li>
                          Late returns incur <strong className="font-bold">100php per hour</strong>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-2">
                    <Label>Will you pick it up in Casuntingan, Mandaue?</Label>
                    <CircleCheckOption
                      checked={pickupConfirmed}
                      onClick={() => setPickupConfirmed((p) => !p)}
                    >
                      Yes
                    </CircleCheckOption>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label>Return time</Label>
                    <Select value={returnTime} onValueChange={setReturnTime}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select return time" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_OPTIONS.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="text-[15px] text-[#ef6890] tracking-[-0.3px] leading-[20px]">
                      <p>
                        Rentals are based on <strong className="font-bold">24 hour period</strong>
                      </p>
                      <ul className="list-disc pl-5">
                        <li>
                          Late returns incur <strong className="font-bold">100php per hour</strong>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Returning of Camera */}
              <div className="flex flex-col gap-2">
                <Label>Returning of Camera: *</Label>
                <div className="flex flex-col gap-1 pt-1">
                  <CircleCheckOption
                    checked={returnMethod === "maxim_angkas"}
                    onClick={() => setReturnMethod("maxim_angkas")}
                  >
                    Deliver to Seepia via{" "}
                    <strong className="font-bold">maxim or angkas</strong>
                  </CircleCheckOption>
                  <CircleCheckOption
                    checked={returnMethod === "personal_casuntingan"}
                    onClick={() => setReturnMethod("personal_casuntingan")}
                  >
                    Personally deliver it in{" "}
                    <strong className="font-bold">Casuntingan mandaue</strong>
                  </CircleCheckOption>
                </div>
              </div>
            </div>
          </section>

          {/* 3. Socials */}
          <section className="flex flex-col gap-5 py-2">
            <div className="px-3 flex flex-col gap-1">
              <h2 className="font-semibold text-[30px] md:text-[32px] leading-[32px] tracking-[-0.64px] text-[#ef6890]">
                Socials
              </h2>
              <p className="text-[16px] text-[#ef6890] tracking-[-0.32px]">
                At least <strong className="font-bold">2 required</strong>
              </p>
            </div>
            <div className="flex flex-col gap-3 px-2 md:px-6">
              <div className="flex flex-col gap-2">
                <Label htmlFor="social-fb">Facebook</Label>
                <Input
                  id="social-fb"
                  value={socialFacebook}
                  onChange={(e) => setSocialFacebook(e.target.value)}
                  placeholder="facebook.com/username"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="social-ig">Instagram</Label>
                <Input
                  id="social-ig"
                  value={socialInstagram}
                  onChange={(e) => setSocialInstagram(e.target.value)}
                  placeholder="instagram.com/username"
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="social-tt">Tiktok</Label>
                <Input
                  id="social-tt"
                  value={socialTiktok}
                  onChange={(e) => setSocialTiktok(e.target.value)}
                  placeholder="@username"
                />
              </div>
            </div>
          </section>

          {/* 4. I'm renting for */}
          <section className="flex flex-col gap-3 py-2">
            <h2 className="px-3 font-semibold text-[30px] md:text-[32px] leading-[32px] tracking-[-0.64px] text-[#ef6890]">
              I&apos;m renting for:
            </h2>
            <div className="flex flex-col gap-1 px-4 md:px-8">
              {OCCASION_OPTIONS.map((occ) => (
                <CircleCheckOption
                  key={occ}
                  checked={rentingFor.includes(occ)}
                  onClick={() => toggleOccasion(occ)}
                >
                  {occ}
                </CircleCheckOption>
              ))}
              <div className="flex flex-col gap-2 pt-2 pl-2">
                <label
                  htmlFor="other-occasion"
                  className="text-[16px] text-[#99435c]"
                >
                  Other Special Occasions:
                </label>
                <Input
                  id="other-occasion"
                  className="h-[36px]"
                  value={otherOccasion}
                  onChange={(e) => setOtherOccasion(e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* 5. For our IG */}
          <section className="flex flex-col gap-3 py-2">
            <div className="px-3 flex flex-col gap-2">
              <h2 className="font-semibold text-[30px] md:text-[32px] leading-[32px] tracking-[-0.64px] text-[#ef6890]">
                For our IG
              </h2>
              <p className="font-medium text-[16px] leading-[20px] tracking-[-0.32px] text-[#ef6890]">
                Would you allow us to share your photos/videos on our page and social media?
              </p>
            </div>
            <div className="flex flex-col gap-2 px-4 md:px-6">
              <CircleCheckOption
                checked={allowIgShare === true}
                onClick={() => setAllowIgShare(true)}
              >
                Yes, you may share them
              </CircleCheckOption>
              <div className="pl-3 mb-1">
                <div className="border-l-2 border-[#99435c] pl-4">
                  <p className="font-light italic text-[14px] leading-[17px] tracking-[-0.28px] text-[#ef6890] text-justify">
                    Please leave the photos/videos that you want us to share on the camera upon
                    return. We&apos;ll save them ourselves to keep the original quality
                  </p>
                </div>
              </div>
              <CircleCheckOption
                checked={allowIgShare === false}
                onClick={() => setAllowIgShare(false)}
              >
                No, I prefer to keep them private
              </CircleCheckOption>
            </div>
          </section>

          {/* 6. Selfie with Valid ID */}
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
                <h2 className="font-bold text-[30px] md:text-[36px] leading-[1.15] tracking-[-0.72px] text-[#ef6890]">
                  Selfie with Valid ID
                </h2>
              </div>
              <p className="text-[16px] leading-[20px] tracking-[-0.32px] text-[#ef6890]">
                Must be (such as National ID, Passport, Driver&apos;s License).{" "}
                <strong className="font-semibold">Use parents&apos; ID if none</strong>
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 px-2 md:px-6">
              <ImageUploadBox
                labelTop="Upload"
                labelBottom="ID only"
                value={idOnlyUrl}
                uploading={uploadingSlot === "id_only"}
                onSelectFile={(f) => handleUpload(f, "id_only")}
                onClear={() => setIdOnlyUrl("")}
              />
              <ImageUploadBox
                labelTop="Upload"
                labelBottom="selfie with ID"
                value={selfieWithIdUrl}
                uploading={uploadingSlot === "selfie"}
                onSelectFile={(f) => handleUpload(f, "selfie")}
                onClear={() => setSelfieWithIdUrl("")}
              />
            </div>
          </section>

          {/* 7. Signature */}
          <section className="flex flex-col gap-3 py-2">
            <div className="flex items-center gap-4 px-3">
              <img
                src="/icon/section-pen-signature.svg"
                alt=""
                width={40}
                height={40}
                className="size-[40px] shrink-0"
              />
              <h2 className="font-bold text-[30px] md:text-[36px] leading-[48px] tracking-[-0.72px] text-[#ef6890]">
                Signature
              </h2>
            </div>
            <div className="px-2 md:px-6">
              <ImageUploadBox
                singleLabel="Upload an image"
                value={signatureUrl}
                uploading={uploadingSlot === "signature"}
                onSelectFile={(f) => handleUpload(f, "signature")}
                onClear={() => setSignatureUrl("")}
              />
            </div>
          </section>

          {/* Mobile Submit + Terms Footer */}
          <div className="lg:hidden pt-4 px-2">{SubmitAndTermsBlock}</div>
        </div>

        {/* RIGHT COLUMN (Desktop 412px — matches Figma 205:416) */}
        <aside className="hidden lg:flex flex-col gap-6 w-[412px]">
          {SummaryCard}

          <div className="flex-1 flex flex-col justify-between gap-12 py-3">
            {AgreementBlock}

            {/* Vertical Brand Collage Artwork matching Figma 254:1071 */}
            <div className="flex-1 min-h-[520px] px-3">
              <div className="w-full h-full rounded-[12px] overflow-hidden bg-[#fcf0f4] relative">
                <img
                  src="/images/vertical-brand-image.jpg"
                  alt="Seepia camera showcase"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {SubmitAndTermsBlock}
          </div>
        </aside>
      </form>
    </div>
  );
}
