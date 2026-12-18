import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type {
  AdminUser,
  BlockedDate,
  Booking,
  BookingStatus,
  Camera,
  CameraBadge,
  CameraCardStyle,
  CameraLayoutSlot,
  DurationTier,
  FulfillmentMethod,
  ReturnMethod,
} from "@/types/seepia";

interface LocalDbSchema {
  cameras: Camera[];
  bookings: Booking[];
  blocked_dates: BlockedDate[];
  admins: AdminUser[];
}

const LOCAL_DB_PATH = path.join(process.cwd(), "data", "local-db.json");
const LOCAL_UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
let memoryDb: LocalDbSchema | null = null;

function buildSeedData(): LocalDbSchema {
  const g7xId = "11111111-1111-4111-8111-111111111111";
  const osmoId = "22222222-2222-4222-8222-222222222222";
  const fz55Id = "33333333-3333-4333-8333-333333333333";

  const cameras: Camera[] = [
    {
      id: g7xId,
      slug: "g7x-mark-iii",
      name: "G7X - Mark III",
      description:
        "Its compact, premium design makes it perfect for Instagram, TikTok, travel, lifestyle content, and timeless memories.",
      image_url: "/equipment-mock/canon_g7x_top.png",
      badges: [{ label: "Personal Favorite", variant: "soft" }],
      price_1_2_days: 500,
      price_3_4_days: 470,
      price_custom_days: 450,
      layout_slot: "featured",
      is_active: true,
      sort_order: 1,
      created_at: "2026-07-01T08:00:00.000Z",
    },
    {
      id: osmoId,
      slug: "osmo-pocket-4",
      name: "OSMO Pocket 4",
      description: "Ultra-portable 4K/240fps gimbal camera",
      image_url: "/equipment-mock/dji-osmo-pocket-4-front.png",
      badges: [
        { label: "NEW", variant: "hot" },
        { label: "FULL SET", variant: "dark-dot" },
      ],
      price_1_2_days: 550,
      price_3_4_days: 500,
      price_custom_days: 470,
      layout_slot: "left",
      is_active: true,
      sort_order: 2,
      created_at: "2026-07-01T08:05:00.000Z",
    },
    {
      id: fz55Id,
      slug: "fz55-pixpro",
      name: "FZ55 - PIXPRO",
      description:
        "One-touch HD video, 28mm wide-angle lens and a host of features and shooting modes",
      image_url: "/equipment-mock/kodak-fz55-pixpro-front.png",
      badges: [{ label: "Classic", variant: "soft" }],
      price_1_2_days: 350,
      price_3_4_days: 320,
      price_custom_days: 300,
      layout_slot: "right",
      is_active: true,
      sort_order: 3,
      created_at: "2026-07-01T08:10:00.000Z",
    },
  ];

  // Matches the exact sample entries visible in the Figma Admin & Review screens
  const bookings: Booking[] = [
    {
      id: "aaaa1111-1111-4111-8111-111111111111",
      camera_id: g7xId,
      status: "pending",
      rental_dates: ["2026-07-12", "2026-07-13"],
      duration_tier: "1-2",
      price_per_day: 500,
      total_price: 1000,
      full_name: "Jane M. Doe",
      date_of_birth: "2001-01-01",
      age: 25,
      contact_no: "09876543210",
      email: "janedoe@gmail.com",
      fulfillment_method: "delivery",
      address: "Aling Susan Store, Mandaue City",
      preferred_delivery_time: "3:00 PM",
      pickup_confirmed: false,
      return_time: "9:00 AM",
      return_method: "personal_casuntingan",
      social_facebook: "facebook.com/jane.doe",
      social_instagram: "instagram.com/jane.doe/",
      social_tiktok: "",
      renting_for: ["Birthday"],
      other_occasion: "",
      allow_ig_share: true,
      id_only_url: "",
      selfie_with_id_url: "",
      signature_url: "",
      agreed_terms: true,
      admin_notes: "",
      created_at: "2026-07-11T06:08:00.000Z",
    },
    {
      id: "aaaa2222-2222-4222-8222-222222222222",
      camera_id: g7xId,
      status: "approved",
      rental_dates: ["2026-07-14", "2026-07-15", "2026-07-16"],
      duration_tier: "3-4",
      price_per_day: 470,
      total_price: 1410,
      full_name: "Stephanie Curry",
      date_of_birth: "1999-03-14",
      age: 27,
      contact_no: "09171234567",
      email: "stephanie.curry@gmail.com",
      fulfillment_method: "pickup",
      address: "Banilad, Mandaue City",
      preferred_delivery_time: "",
      pickup_confirmed: true,
      return_time: "5:00 PM",
      return_method: "personal_casuntingan",
      social_facebook: "facebook.com/stephanie.curry",
      social_instagram: "instagram.com/steph.curry",
      social_tiktok: "@stephcurry",
      renting_for: ["Travel"],
      other_occasion: "",
      allow_ig_share: true,
      id_only_url: "",
      selfie_with_id_url: "",
      signature_url: "",
      agreed_terms: true,
      admin_notes: "50% downpayment received via GCash.",
      created_at: "2026-07-11T09:10:00.000Z",
    },
    {
      id: "aaaa3333-3333-4333-8333-333333333333",
      camera_id: g7xId,
      status: "pending",
      rental_dates: ["2026-07-18", "2026-07-19"],
      duration_tier: "1-2",
      price_per_day: 500,
      total_price: 1000,
      full_name: "Lebrenda James",
      date_of_birth: "2000-12-30",
      age: 25,
      contact_no: "09287654321",
      email: "lebrenda.james@gmail.com",
      fulfillment_method: "delivery",
      address: "IT Park, Cebu City",
      preferred_delivery_time: "1:00 PM",
      pickup_confirmed: false,
      return_time: "1:00 PM",
      return_method: "maxim_angkas",
      social_facebook: "facebook.com/lebrenda.james",
      social_instagram: "instagram.com/lebrendajames",
      social_tiktok: "",
      renting_for: ["Night Out"],
      other_occasion: "",
      allow_ig_share: false,
      id_only_url: "",
      selfie_with_id_url: "",
      signature_url: "",
      agreed_terms: true,
      admin_notes: "",
      created_at: "2026-07-11T09:45:00.000Z",
    },
    {
      id: "aaaa4444-4444-4444-8444-444444444444",
      camera_id: osmoId,
      status: "pending",
      rental_dates: ["2026-07-20", "2026-07-21"],
      duration_tier: "1-2",
      price_per_day: 550,
      total_price: 1100,
      full_name: "Camille Santos",
      date_of_birth: "2002-05-19",
      age: 24,
      contact_no: "09951112233",
      email: "camille.santos@gmail.com",
      fulfillment_method: "delivery",
      address: "Centro, Mandaue City",
      preferred_delivery_time: "10:00 AM",
      pickup_confirmed: false,
      return_time: "10:00 AM",
      return_method: "maxim_angkas",
      social_facebook: "facebook.com/camillesantos",
      social_instagram: "instagram.com/camille.santos",
      social_tiktok: "",
      renting_for: ["Travel"],
      other_occasion: "Siargao vlog",
      allow_ig_share: true,
      id_only_url: "",
      selfie_with_id_url: "",
      signature_url: "",
      agreed_terms: true,
      admin_notes: "",
      created_at: "2026-07-11T08:32:00.000Z",
    },
  ];

  // Matches the disabled/booked dates shown on the Figma July 2026 calendar (5, 7, 9, 10, 24)
  const blockedDates: BlockedDate[] = [
    "2026-07-05",
    "2026-07-07",
    "2026-07-09",
    "2026-07-10",
    "2026-07-24",
  ].map((d, idx) => ({
    id: `bbbb000${idx}-0000-4000-8000-00000000000${idx}`,
    camera_id: g7xId,
    blocked_date: d,
    reason: "Booked / Maintenance",
    created_at: "2026-07-01T00:00:00.000Z",
  }));

  const admins: AdminUser[] = [
    {
      id: "99999999-9999-4999-8999-999999999999",
      name: "Seepia Admin",
      email: "admin@seepia.com",
      created_at: "2026-07-01T00:00:00.000Z",
    },
  ];

  return { cameras, bookings, blocked_dates: blockedDates, admins };
}

async function readLocalDb(): Promise<LocalDbSchema> {
  if (memoryDb) return memoryDb;
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, "utf8");
    memoryDb = JSON.parse(raw) as LocalDbSchema;
    return memoryDb;
  } catch {
    const seed = buildSeedData();
    memoryDb = seed;
    await writeLocalDb(seed);
    return seed;
  }
}

async function writeLocalDb(db: LocalDbSchema): Promise<void> {
  memoryDb = db;
  try {
    await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
    await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Serverless environments (like Vercel) have a read-only filesystem;
    // keep in-memory fallback so pages never 500 when Supabase vars are not yet set.
  }
}

export function getStorageMode(): "supabase" | "local" {
  return isSupabaseConfigured() ? "supabase" : "local";
}

// ============================================================
// CAMERAS CRUD
// ============================================================

const STYLE_SENTINEL_KEY = "__seepia_card_style";

export function sanitizeCardStyle(raw: unknown): CameraCardStyle {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const obj = raw as Record<string, unknown>;
  const out: CameraCardStyle = {};

  const num = (v: unknown, min: number, max: number): number | undefined => {
    if (v === undefined || v === null || v === "") return undefined;
    const n = Number(v);
    if (!Number.isFinite(n)) return undefined;
    return Math.round(Math.min(max, Math.max(min, n)));
  };

  const cardWidth = num(obj.cardWidth, 280, 992);
  if (cardWidth !== undefined) out.cardWidth = cardWidth;

  const cardHeight = num(obj.cardHeight, 260, 680);
  if (cardHeight !== undefined) out.cardHeight = cardHeight;

  const infoPanelSize = num(obj.infoPanelSize, 200, 460);
  if (infoPanelSize !== undefined) out.infoPanelSize = infoPanelSize;

  const imageScale = num(obj.imageScale, 40, 180);
  if (imageScale !== undefined && imageScale !== 100) out.imageScale = imageScale;

  const imageOffsetX = num(obj.imageOffsetX, -220, 220);
  if (imageOffsetX !== undefined && imageOffsetX !== 0) out.imageOffsetX = imageOffsetX;

  const imageOffsetY = num(obj.imageOffsetY, -180, 180);
  if (imageOffsetY !== undefined && imageOffsetY !== 0) out.imageOffsetY = imageOffsetY;

  const imageRotate = num(obj.imageRotate, -30, 30);
  if (imageRotate !== undefined && imageRotate !== 0) out.imageRotate = imageRotate;

  if (obj.featuredSide === "left" || obj.featuredSide === "right") {
    out.featuredSide = obj.featuredSide;
  }

  if (obj.pinkShadow === "on" || obj.pinkShadow === "off") {
    out.pinkShadow = obj.pinkShadow;
  }

  return out;
}

function normalizeCameraRow(raw: unknown): Camera {
  const row = raw as Omit<Camera, "badges" | "card_style"> & {
    badges?: unknown[];
    card_style?: unknown;
  };
  const rawBadges: unknown[] = Array.isArray(row.badges) ? row.badges : [];

  let fallbackStyle: CameraCardStyle = {};
  const cleanBadges: CameraBadge[] = [];

  for (const item of rawBadges) {
    if (
      item &&
      typeof item === "object" &&
      STYLE_SENTINEL_KEY in (item as Record<string, unknown>)
    ) {
      fallbackStyle = sanitizeCardStyle(
        (item as Record<string, unknown>)[STYLE_SENTINEL_KEY]
      );
    } else if (
      item &&
      typeof item === "object" &&
      "label" in (item as Record<string, unknown>)
    ) {
      cleanBadges.push(item as CameraBadge);
    }
  }

  const columnStyle = sanitizeCardStyle(row.card_style);
  const cardStyle =
    Object.keys(columnStyle).length > 0 ? columnStyle : fallbackStyle;

  return {
    ...row,
    badges: cleanBadges,
    card_style: cardStyle,
  };
}

function isMissingCardStyleColumnError(message: string): boolean {
  const lower = message.toLowerCase();
  return lower.includes("card_style") && (lower.includes("column") || lower.includes("schema"));
}

function packBadgesWithFallbackStyle(
  badges: CameraBadge[],
  cardStyle: CameraCardStyle
): unknown[] {
  const clean = badges.filter(
    (b) => b && typeof b === "object" && "label" in b && !(STYLE_SENTINEL_KEY in b)
  );
  if (Object.keys(cardStyle).length === 0) return clean;
  return [...clean, { [STYLE_SENTINEL_KEY]: cardStyle }];
}

export async function listCameras(includeInactive = false): Promise<Camera[]> {
  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    let query = sb.from("cameras").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true });
    if (!includeInactive) {
      query = query.eq("is_active", true);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map(normalizeCameraRow);
  }

  const db = await readLocalDb();
  return db.cameras
    .filter((c) => includeInactive || c.is_active)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(normalizeCameraRow);
}

export async function getCameraById(id: string): Promise<Camera | null> {
  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    const { data, error } = await sb.from("cameras").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? normalizeCameraRow(data) : null;
  }
  const db = await readLocalDb();
  const found = db.cameras.find((c) => c.id === id);
  return found ? normalizeCameraRow(found) : null;
}

export interface CameraInput {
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
}

export async function createCamera(input: CameraInput): Promise<Camera> {
  const cleanStyle = sanitizeCardStyle(input.card_style);
  const cleanInput = {
    ...input,
    card_style: cleanStyle,
  };

  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    const { data, error } = await sb.from("cameras").insert(cleanInput).select().single();
    if (error && isMissingCardStyleColumnError(error.message)) {
      const { card_style: _omitted, ...withoutStyle } = cleanInput;
      const fallbackPayload = {
        ...withoutStyle,
        badges: packBadgesWithFallbackStyle(cleanInput.badges, cleanStyle),
      };
      const retry = await sb.from("cameras").insert(fallbackPayload).select().single();
      if (retry.error) throw new Error(retry.error.message);
      return normalizeCameraRow(retry.data);
    }
    if (error) throw new Error(error.message);
    return normalizeCameraRow(data);
  }

  const db = await readLocalDb();
  const now = new Date().toISOString();
  const created: Camera = {
    id: crypto.randomUUID(),
    ...cleanInput,
    created_at: now,
    updated_at: now,
  };
  db.cameras.push(created);
  await writeLocalDb(db);
  return normalizeCameraRow(created);
}

export async function updateCamera(id: string, patch: Partial<CameraInput>): Promise<Camera | null> {
  const cleanPatch: Partial<CameraInput> = { ...patch };
  if (patch.card_style !== undefined) {
    cleanPatch.card_style = sanitizeCardStyle(patch.card_style);
  }

  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    const { data, error } = await sb
      .from("cameras")
      .update({ ...cleanPatch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .maybeSingle();

    if (error && isMissingCardStyleColumnError(error.message)) {
      const existing = await getCameraById(id);
      const { card_style: patchStyle, ...withoutStyle } = cleanPatch;
      const mergedBadges = cleanPatch.badges ?? existing?.badges ?? [];
      const mergedStyle =
        patchStyle !== undefined ? patchStyle : existing?.card_style ?? {};
      const retry = await sb
        .from("cameras")
        .update({
          ...withoutStyle,
          badges: packBadgesWithFallbackStyle(mergedBadges, mergedStyle),
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .maybeSingle();
      if (retry.error) throw new Error(retry.error.message);
      return retry.data ? normalizeCameraRow(retry.data) : null;
    }

    if (error) throw new Error(error.message);
    return data ? normalizeCameraRow(data) : null;
  }

  const db = await readLocalDb();
  const idx = db.cameras.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  db.cameras[idx] = {
    ...db.cameras[idx],
    ...cleanPatch,
    updated_at: new Date().toISOString(),
  };
  await writeLocalDb(db);
  return normalizeCameraRow(db.cameras[idx]);
}

export async function deleteCamera(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    const { error } = await sb.from("cameras").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }

  const db = await readLocalDb();
  const before = db.cameras.length;
  db.cameras = db.cameras.filter((c) => c.id !== id);
  db.bookings = db.bookings.filter((b) => b.camera_id !== id);
  db.blocked_dates = db.blocked_dates.filter((d) => d.camera_id !== id);
  await writeLocalDb(db);
  return db.cameras.length < before;
}

// ============================================================
// BOOKINGS CRUD
// ============================================================

export interface BookingFilters {
  cameraId?: string;
  status?: BookingStatus | "all";
  date?: string;
  search?: string;
}

export async function listBookings(filters: BookingFilters = {}): Promise<Booking[]> {
  const cameras = await listCameras(true);
  const cameraMap = new Map(cameras.map((c) => [c.id, c]));

  let rows: Booking[] = [];

  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    let query = sb.from("bookings").select("*").order("created_at", { ascending: false });
    if (filters.cameraId && filters.cameraId !== "all") {
      query = query.eq("camera_id", filters.cameraId);
    }
    if (filters.status && filters.status !== "all") {
      query = query.eq("status", filters.status);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    rows = (data ?? []) as Booking[];
  } else {
    const db = await readLocalDb();
    rows = [...db.bookings].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    if (filters.cameraId && filters.cameraId !== "all") {
      rows = rows.filter((b) => b.camera_id === filters.cameraId);
    }
    if (filters.status && filters.status !== "all") {
      rows = rows.filter((b) => b.status === filters.status);
    }
  }

  if (filters.date) {
    rows = rows.filter((b) => b.rental_dates.includes(filters.date!));
  }

  if (filters.search) {
    const q = filters.search.toLowerCase().trim();
    rows = rows.filter(
      (b) =>
        b.full_name.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.contact_no.toLowerCase().includes(q) ||
        b.address.toLowerCase().includes(q)
    );
  }

  return rows.map((b) => {
    const cam = cameraMap.get(b.camera_id);
    return {
      ...b,
      camera_name: cam?.name ?? "Unknown Camera",
      camera_slug: cam?.slug ?? "",
    };
  });
}

export async function getBookingById(id: string): Promise<Booking | null> {
  const cameras = await listCameras(true);
  const cameraMap = new Map(cameras.map((c) => [c.id, c]));

  let booking: Booking | null = null;
  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    const { data, error } = await sb.from("bookings").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    booking = (data as Booking) ?? null;
  } else {
    const db = await readLocalDb();
    booking = db.bookings.find((b) => b.id === id) ?? null;
  }

  if (!booking) return null;
  const cam = cameraMap.get(booking.camera_id);
  return {
    ...booking,
    camera_name: cam?.name ?? "Unknown Camera",
    camera_slug: cam?.slug ?? "",
  };
}

export interface CreateBookingInput {
  camera_id: string;
  status?: BookingStatus;
  rental_dates: string[];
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
  preferred_delivery_time?: string;
  pickup_confirmed?: boolean;
  return_time: string;
  return_method: ReturnMethod;
  social_facebook?: string;
  social_instagram?: string;
  social_tiktok?: string;
  renting_for?: string[];
  other_occasion?: string;
  allow_ig_share?: boolean;
  id_only_url?: string;
  selfie_with_id_url?: string;
  signature_url?: string;
  agreed_terms?: boolean;
  admin_notes?: string;
}

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const normalized = {
    camera_id: input.camera_id,
    status: input.status ?? ("pending" as BookingStatus),
    rental_dates: [...input.rental_dates].sort(),
    duration_tier: input.duration_tier,
    price_per_day: Number(input.price_per_day) || 500,
    total_price:
      Number(input.total_price) ||
      (Number(input.price_per_day) || 500) * Math.max(1, input.rental_dates.length),
    full_name: input.full_name.trim(),
    date_of_birth: input.date_of_birth || "",
    age: Number(input.age) || 18,
    contact_no: input.contact_no || "",
    email: input.email || "",
    fulfillment_method: input.fulfillment_method || "delivery",
    address: input.address || "",
    preferred_delivery_time: input.preferred_delivery_time || "",
    pickup_confirmed: Boolean(input.pickup_confirmed),
    return_time: input.return_time || "",
    return_method: input.return_method || "maxim_angkas",
    social_facebook: input.social_facebook || "",
    social_instagram: input.social_instagram || "",
    social_tiktok: input.social_tiktok || "",
    renting_for: input.renting_for ?? [],
    other_occasion: input.other_occasion || "",
    allow_ig_share: Boolean(input.allow_ig_share),
    id_only_url: input.id_only_url || "",
    selfie_with_id_url: input.selfie_with_id_url || "",
    signature_url: input.signature_url || "",
    agreed_terms: Boolean(input.agreed_terms),
    admin_notes: input.admin_notes || "",
  };

  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    const { data, error } = await sb.from("bookings").insert(normalized).select().single();
    if (error) throw new Error(error.message);
    return data as Booking;
  }

  const db = await readLocalDb();
  const now = new Date().toISOString();
  const created: Booking = {
    id: crypto.randomUUID(),
    ...normalized,
    created_at: now,
    updated_at: now,
  };
  db.bookings.unshift(created);
  await writeLocalDb(db);
  return created;
}

export async function updateBooking(
  id: string,
  patch: Partial<CreateBookingInput>
): Promise<Booking | null> {
  const cleanPatch: Record<string, unknown> = { ...patch, updated_at: new Date().toISOString() };
  if (patch.rental_dates) {
    cleanPatch.rental_dates = [...patch.rental_dates].sort();
  }

  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    const { data, error } = await sb
      .from("bookings")
      .update(cleanPatch)
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Booking) ?? null;
  }

  const db = await readLocalDb();
  const idx = db.bookings.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  db.bookings[idx] = {
    ...db.bookings[idx],
    ...(cleanPatch as Partial<Booking>),
  };
  await writeLocalDb(db);
  return db.bookings[idx];
}

export async function deleteBooking(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    const { error } = await sb.from("bookings").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }

  const db = await readLocalDb();
  const before = db.bookings.length;
  db.bookings = db.bookings.filter((b) => b.id !== id);
  await writeLocalDb(db);
  return db.bookings.length < before;
}

// ============================================================
// BLOCKED DATES & AVAILABILITY
// ============================================================

export async function listBlockedDates(cameraId?: string): Promise<BlockedDate[]> {
  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    let query = sb.from("blocked_dates").select("*").order("blocked_date", { ascending: true });
    if (cameraId && cameraId !== "all") {
      query = query.eq("camera_id", cameraId);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as BlockedDate[];
  }

  const db = await readLocalDb();
  return db.blocked_dates.filter((d) => !cameraId || cameraId === "all" || d.camera_id === cameraId);
}

export async function getUnavailableDatesForCamera(cameraId: string): Promise<{
  blockedDates: string[];
  approvedDates: string[];
  pendingDates: string[];
}> {
  const [blocked, bookings] = await Promise.all([
    listBlockedDates(cameraId),
    listBookings({ cameraId }),
  ]);

  const blockedSet = new Set(blocked.map((b) => b.blocked_date));
  const approvedSet = new Set<string>();
  const pendingSet = new Set<string>();

  for (const booking of bookings) {
    if (booking.status === "approved") {
      booking.rental_dates.forEach((d) => approvedSet.add(d));
    } else if (booking.status === "pending") {
      booking.rental_dates.forEach((d) => pendingSet.add(d));
    }
  }

  return {
    blockedDates: Array.from(blockedSet),
    approvedDates: Array.from(approvedSet),
    pendingDates: Array.from(pendingSet),
  };
}

export async function toggleBlockedDate(
  cameraId: string,
  blockedDate: string,
  reason = "Blocked by admin"
): Promise<{ blocked: boolean }> {
  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    const { data: existing } = await sb
      .from("blocked_dates")
      .select("id")
      .eq("camera_id", cameraId)
      .eq("blocked_date", blockedDate)
      .maybeSingle();

    if (existing) {
      await sb.from("blocked_dates").delete().eq("id", existing.id);
      return { blocked: false };
    }
    const { error } = await sb
      .from("blocked_dates")
      .insert({ camera_id: cameraId, blocked_date: blockedDate, reason });
    if (error) throw new Error(error.message);
    return { blocked: true };
  }

  const db = await readLocalDb();
  const idx = db.blocked_dates.findIndex(
    (d) => d.camera_id === cameraId && d.blocked_date === blockedDate
  );
  if (idx !== -1) {
    db.blocked_dates.splice(idx, 1);
    await writeLocalDb(db);
    return { blocked: false };
  }
  db.blocked_dates.push({
    id: crypto.randomUUID(),
    camera_id: cameraId,
    blocked_date: blockedDate,
    reason,
    created_at: new Date().toISOString(),
  });
  await writeLocalDb(db);
  return { blocked: true };
}

// ============================================================
// ADMIN AUTHENTICATION
// ============================================================

export async function authenticateAdmin(name: string, email: string): Promise<AdminUser | null> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  if (!cleanEmail || !cleanName) return null;

  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    const { data, error } = await sb
      .from("admins")
      .select("*")
      .ilike("email", cleanEmail)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    return data as AdminUser;
  }

  const db = await readLocalDb();
  const found = db.admins.find((a) => a.email.toLowerCase() === cleanEmail);
  if (found) return found;
  return null;
}

// ============================================================
// FILE UPLOADS (Supabase Storage + Local Fallback)
// ============================================================

export async function saveUploadedFile(
  fileBuffer: Buffer,
  originalName: string,
  mimeType: string,
  folder: string
): Promise<string> {
  const safeExt = (path.extname(originalName) || ".png").replace(/[^a-zA-Z0-9.]/g, "");
  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${safeExt}`;
  const objectPath = `${folder}/${fileName}`;

  if (isSupabaseConfigured()) {
    const sb = createSupabaseServerClient();
    const { error } = await sb.storage.from("rental-uploads").upload(objectPath, fileBuffer, {
      contentType: mimeType || "image/png",
      upsert: false,
    });
    if (error) throw new Error(error.message);
    const { data } = sb.storage.from("rental-uploads").getPublicUrl(objectPath);
    return data.publicUrl;
  }

  try {
    const targetDir = path.join(LOCAL_UPLOADS_DIR, folder);
    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(path.join(targetDir, fileName), fileBuffer);
    return `/uploads/${folder}/${fileName}`;
  } catch {
    // Fallback to inline data URI if running on a read-only serverless filesystem
    const base64 = fileBuffer.toString("base64");
    return `data:${mimeType || "image/png"};base64,${base64}`;
  }
}
