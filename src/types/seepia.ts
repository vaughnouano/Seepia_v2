export type CameraBadgeVariant = "soft" | "hot" | "dark-dot";

export interface CameraBadge {
  label: string;
  variant: CameraBadgeVariant;
}

export type CameraLayoutSlot = "featured" | "left" | "right" | "standard";

export interface CameraCardStyle {
  /** Outer white card width in px on desktop */
  cardWidth?: number;
  /** Outer white card height in px on desktop */
  cardHeight?: number;
  /** Frosted details panel size in px (width for featured horizontal cards, min-height for vertical cards) */
  infoPanelSize?: number;
  /** Camera image scale percentage (50 - 160, default 100) */
  imageScale?: number;
  /** Camera image horizontal nudge in px (-180 to 180, default 0) */
  imageOffsetX?: number;
  /** Camera image vertical nudge in px (-140 to 140, default 0) */
  imageOffsetY?: number;
  /** Camera image rotation in degrees (-25 to 25, default 0) */
  imageRotate?: number;
  /** Side where camera sits on 'featured' wide cards ('auto' alternates left/right) */
  featuredSide?: "auto" | "left" | "right";
  /** Pink sticker drop shadow override ('auto' skips presets that already have baked shadows) */
  pinkShadow?: "auto" | "on" | "off";
}

export interface Camera {
  id: string;
  slug: string;
  name: string;
  description: string;
  image_url: string;
  badges: CameraBadge[];
  price_1_2_days: number;
  price_3_4_days: number;
  price_custom_days: number;
  layout_slot: CameraLayoutSlot;
  card_style?: CameraCardStyle;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at?: string;
}

export type BookingStatus = "pending" | "approved" | "done" | "rejected";
export type DurationTier = "1-2" | "3-4" | "custom";
export type FulfillmentMethod = "delivery" | "pickup";
export type ReturnMethod = "maxim_angkas" | "personal_casuntingan";

export interface Booking {
  id: string;
  camera_id: string;
  camera_name?: string;
  camera_slug?: string;
  status: BookingStatus;
  rental_dates: string[]; // ISO dates: ['2026-07-12', '2026-07-13']
  duration_tier: DurationTier;
  price_per_day: number;
  total_price: number;
  full_name: string;
  date_of_birth: string;
  age: number;
  contact_no: string;
  email: string;
  fulfillment_method: FulfillmentMethod;
  address: string;
  preferred_delivery_time: string;
  pickup_confirmed: boolean;
  return_time: string;
  return_method: ReturnMethod;
  social_facebook: string;
  social_instagram: string;
  social_tiktok: string;
  renting_for: string[];
  other_occasion: string;
  allow_ig_share: boolean;
  id_only_url: string;
  selfie_with_id_url: string;
  signature_url: string;
  agreed_terms: boolean;
  admin_notes: string;
  created_at: string;
  updated_at?: string;
}

export interface BlockedDate {
  id: string;
  camera_id: string;
  blocked_date: string; // ISO date 'YYYY-MM-DD'
  reason: string;
  created_at: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface BookingDraft {
  cameraId: string;
  cameraSlug: string;
  cameraName: string;
  durationTier: DurationTier;
  pricePerDay: number;
  rentalDates: string[];
  fullName?: string;
  dateOfBirth?: string;
  age?: string;
  contactNo?: string;
  email?: string;
  fulfillmentMethod?: FulfillmentMethod;
  address?: string;
  preferredDeliveryTime?: string;
  pickupConfirmed?: boolean;
  returnTime?: string;
  returnMethod?: ReturnMethod;
  socialFacebook?: string;
  socialInstagram?: string;
  socialTiktok?: string;
  rentingFor?: string[];
  otherOccasion?: string;
  allowIgShare?: boolean | null;
  idOnlyUrl?: string;
  selfieWithIdUrl?: string;
  signatureUrl?: string;
  agreedTerms?: boolean;
}
