"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const DRAFT_KEY = "seepia_booking_draft";

export default function TermsPage() {
  const router = useRouter();

  const handleAgree = () => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      const draft = raw ? JSON.parse(raw) : {};
      sessionStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ ...draft, agreedTerms: true })
      );
    } catch {
      // ignore storage errors
    }
    router.push("/form");
  };

  return (
    <main className="min-h-screen bg-[#fffefe] flex flex-col items-center px-6 py-12 md:py-[120px]">
      <div className="w-full max-w-[772px] flex flex-col gap-4">
        <div className="mb-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 text-[#ef6890] text-[18px] md:text-[22px] tracking-[-0.44px] hover:opacity-80 transition-opacity cursor-pointer"
          >
            <ArrowLeft className="size-6" />
            <span>Back</span>
          </button>
        </div>

        {/* Header matching Figma 249:776 */}
        <div className="flex items-center gap-4 py-4">
          <img
            src="/icon/section-agreement.svg"
            alt=""
            width={48}
            height={48}
            className="size-[42px] md:size-[48px] shrink-0"
          />
          <h1 className="font-bold text-[34px] md:text-[48px] leading-[1.08] tracking-[-0.96px] text-[#ef6890]">
            Terms &amp; Condition
          </h1>
        </div>

        {/* Eligibility */}
        <section className="flex flex-col gap-4 pb-3">
          <h2 className="font-bold text-[22px] md:text-[24px] leading-[32px] tracking-[-0.48px] text-[#ef6890]">
            Eligibility
          </h2>
          <ul className="list-disc pl-7 space-y-1 text-[17px] md:text-[20px] leading-[28px] md:leading-[30px] text-[#99435c] text-justify">
            <li>
              Renters must be <strong className="font-bold">18 years old and above</strong>.
            </li>
            <li>
              Valid <strong className="font-bold">government-issued IDs</strong> are{" "}
              <strong className="font-bold">required</strong>.
            </li>
            <li>
              Accounts must be active and publicly{" "}
              <strong className="font-bold">accessible for verification</strong>.
            </li>
            <li>
              We reserve the{" "}
              <strong className="font-bold">
                right to decline bookings that cannot be properly verified
              </strong>
              .
            </li>
          </ul>
        </section>

        {/* Security Deposit */}
        <section className="flex flex-col gap-4 pb-3">
          <h2 className="font-bold text-[22px] md:text-[24px] leading-[32px] tracking-[-0.48px] text-[#ef6890]">
            Security Deposit
          </h2>
          <ul className="list-disc pl-7 space-y-1 text-[17px] md:text-[20px] leading-[28px] md:leading-[30px] text-[#99435c] text-justify">
            <li>
              A P500 refundable <strong className="font-bold">security deposit is required</strong>.
            </li>
            <li>
              The deposit <strong className="font-bold">will be returned within 24 hours</strong>{" "}
              after the equipment has been inspected.
            </li>
            <li>
              Any damages, missing accessories, or unpaid fees will be deducted from the deposit.
            </li>
          </ul>
        </section>

        {/* Rental Duration */}
        <section className="flex flex-col gap-4 pb-3">
          <h2 className="font-bold text-[22px] md:text-[24px] leading-[32px] tracking-[-0.48px] text-[#ef6890]">
            Rental Duration
          </h2>
          <ul className="list-disc pl-7 space-y-1 text-[17px] md:text-[20px] leading-[28px] md:leading-[30px] text-[#99435c] text-justify">
            <li>
              Rentals are <strong className="font-bold">based on a 24-hour</strong> period.
            </li>
            <li>
              The <strong className="font-bold">return time must match the pickup time</strong>.
            </li>
            <li>
              Pickup time <strong className="font-bold">may be adjusted</strong> upon approval.
            </li>
            <li>
              Late returns incur <strong className="font-bold">P100 per hour</strong>.
            </li>
          </ul>
        </section>

        {/* Care & Responsibility */}
        <section className="flex flex-col gap-4 pb-3">
          <h2 className="font-bold text-[22px] md:text-[24px] leading-[32px] tracking-[-0.48px] text-[#ef6890]">
            Care &amp; Responsibility
          </h2>
          <ul className="list-disc pl-7 space-y-1 text-[17px] md:text-[20px] leading-[28px] md:leading-[30px] text-[#99435c] text-justify">
            <li>
              Equipment is{" "}
              <strong className="font-bold">tested, sanitized, and documented</strong> before
              release.
            </li>
            <li>
              Renters must <strong className="font-bold">inspect the unit</strong> upon receipt.
            </li>
            <li>
              Any issues <strong className="font-bold">must be reported</strong> immediately.
            </li>
            <li>
              Equipment{" "}
              <strong className="font-bold">
                must be returned in the same condition with all accessories
              </strong>
              .
            </li>
          </ul>
        </section>

        {/* Pickup & Delivery */}
        <section className="flex flex-col gap-4 pb-3">
          <h2 className="font-bold text-[22px] md:text-[24px] leading-[32px] tracking-[-0.48px] text-[#ef6890]">
            Pickup &amp; Delivery
          </h2>
          <ul className="list-disc pl-7 space-y-1 text-[17px] md:text-[20px] leading-[28px] md:leading-[30px] text-[#99435c] text-justify">
            <li>
              Pickup or delivery <strong className="font-bold">is available</strong>.
            </li>
            <li>
              Delivery fees are shouldered <strong className="font-bold">by the renter</strong>.
            </li>
            <li>
              Delivery schedules <strong className="font-bold">depend on availability</strong>.
            </li>
            <li>
              Renters <strong className="font-bold">must be available</strong> to receive the
              equipment.
            </li>
          </ul>
        </section>

        {/* Cancellation & Refund */}
        <section className="flex flex-col gap-4 pb-3">
          <h2 className="font-bold text-[22px] md:text-[24px] leading-[32px] tracking-[-0.48px] text-[#ef6890]">
            Cancellation &amp; Refund
          </h2>
          <ul className="list-disc pl-7 space-y-1 text-[17px] md:text-[20px] leading-[28px] md:leading-[30px] text-[#99435c] text-justify">
            <li>
              The 50% down payment is{" "}
              <strong className="font-bold">
                non-refundable once the booking is confirmed
              </strong>
              .
            </li>
            <li>Bookings may only be rescheduled subject to availability.</li>
            <li>Refunds will only be issued if Seepia Rentals cancels the reservation.</li>
          </ul>
        </section>

        {/* Agree CTA */}
        <div className="flex justify-end py-8 md:py-12 px-0 md:px-3">
          <Button
            type="button"
            variant="seepia"
            onClick={handleAgree}
            className="w-full md:w-auto h-[60px] px-12 text-[24px] font-bold tracking-[-0.48px]"
          >
            Agree
          </Button>
        </div>

        {/* Footer matching Figma 249:996 */}
        <footer className="border-t-2 border-[#99435c] flex items-center justify-between pt-3 pb-2 text-[16px] font-medium tracking-[-0.32px] text-[#99435c]">
          <span>Seepia</span>
          <span>2026</span>
        </footer>
      </div>
    </main>
  );
}
