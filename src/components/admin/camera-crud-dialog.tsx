"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import {
  ArrowLeftRight,
  Loader2,
  Move,
  Pencil,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  BentoCompactCard,
  FeaturedCameraCard,
  SLOT_DEFAULT_DIMENSIONS,
  StandardCameraCard,
} from "@/components/home-showcase";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "@/lib/utils";
import type {
  Camera,
  CameraBadge,
  CameraCardStyle,
  CameraLayoutSlot,
} from "@/types/seepia";

const PRESET_IMAGES = [
  { label: "G7X Mark III", url: "/equipment-mock/canon_g7x_top.png" },
  { label: "OSMO Pocket 4", url: "/equipment-mock/dji-osmo-pocket-4-front.png" },
  { label: "FZ55 PIXPRO", url: "/equipment-mock/kodak-fz55-pixpro-front.png" },
];

const SLOT_LABELS: Record<CameraLayoutSlot, string> = {
  featured: "Featured Wide",
  left: "Bento Left",
  right: "Bento Right",
  standard: "Standard Grid",
};

function SliderControl({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "px",
  defaultValue,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  defaultValue: number;
  onChange: (val: number) => void;
}) {
  const isModified = value !== defaultValue;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[#99435c]">{label}</span>
        <div className="flex items-center gap-1.5">
          <span className="font-semibold tabular-nums text-[#1b1b1b] bg-[#fcf0f4] border border-[#fadae5] rounded-md px-2 py-0.5">
            {value > 0 && unit !== "%" && min < 0 ? `+${value}` : value}
            {unit}
          </span>
          {isModified && (
            <button
              type="button"
              onClick={() => onChange(defaultValue)}
              title={`Reset to ${defaultValue}${unit}`}
              className="text-[#ef6890] hover:text-[#bf5373] p-0.5 cursor-pointer"
            >
              <RotateCcw className="size-3" />
            </button>
          )}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full bg-[#fadae5] accent-[#ef6890] cursor-pointer"
      />
    </div>
  );
}

function LayoutSlotCard({
  slot,
  selected,
  onSelect,
}: {
  slot: CameraLayoutSlot;
  selected: boolean;
  onSelect: () => void;
}) {
  const meta: Record<CameraLayoutSlot, { title: string; subtitle: string }> = {
    featured: { title: "Featured Wide", subtitle: "Alternating hero row" },
    left: { title: "Bento Left", subtitle: "Narrow portrait card" },
    right: { title: "Bento Right", subtitle: "Wide portrait card" },
    standard: { title: "Standard Grid", subtitle: "2-column grid card" },
  };

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group rounded-[14px] border-2 p-2.5 text-left transition-all cursor-pointer flex flex-col gap-2 ${
        selected
          ? "border-[#ef6890] bg-[#fcf0f4] shadow-[2px_3px_0px_0px_rgba(239,104,144,0.35)]"
          : "border-[#fadae5] bg-white hover:border-[#ef6890]/60 hover:bg-[#fcf0f4]/50"
      }`}
    >
      {/* Mini Wireframe Diagram */}
      <div className="w-full h-11 rounded-[8px] bg-[#faf2f5] border border-[#fadae5] p-1.5 flex items-center justify-center overflow-hidden">
        {slot === "featured" && (
          <div className="w-full h-full flex items-center gap-1">
            <div className="w-2.5 h-6 rounded-[3px] border border-dashed border-[#ef6890]/60 bg-[#ef6890]/10 shrink-0" />
            <div className="flex-1 h-full rounded-[5px] bg-white border border-[#ef6890]/40 p-1 flex items-center gap-1 relative">
              <div className="w-1/2 h-4 -ml-2 rounded-[4px] bg-[#ef6890]/75" />
              <div className="flex-1 h-full rounded-[3px] bg-[#fadae5]" />
            </div>
          </div>
        )}
        {slot === "left" && (
          <div className="w-full h-full flex items-center justify-center gap-1.5">
            <div className="w-8 h-full rounded-[5px] bg-white border border-[#ef6890] p-0.5 flex flex-col justify-end relative">
              <div className="w-5 h-3 mx-auto -mb-1 rounded-[3px] bg-[#ef6890]/80 z-0" />
              <div className="w-full h-4 rounded-[3px] bg-[#fadae5] z-10" />
            </div>
            <div className="w-12 h-full rounded-[5px] bg-white/60 border border-dashed border-[#fadae5]" />
          </div>
        )}
        {slot === "right" && (
          <div className="w-full h-full flex items-center justify-center gap-1.5">
            <div className="w-8 h-full rounded-[5px] bg-white/60 border border-dashed border-[#fadae5]" />
            <div className="w-12 h-full rounded-[5px] bg-white border border-[#ef6890] p-0.5 flex flex-col justify-end relative">
              <div className="w-8 h-3 mx-auto -mb-1 rounded-[3px] bg-[#ef6890]/80 z-0" />
              <div className="w-full h-4 rounded-[3px] bg-[#fadae5] z-10" />
            </div>
          </div>
        )}
        {slot === "standard" && (
          <div className="w-full h-full grid grid-cols-2 gap-1.5">
            <div className="h-full rounded-[5px] bg-white border border-[#ef6890] p-0.5 flex flex-col justify-end">
              <div className="w-5 h-2.5 mx-auto -mb-0.5 rounded-[2px] bg-[#ef6890]/80" />
              <div className="w-full h-3.5 rounded-[2px] bg-[#fadae5]" />
            </div>
            <div className="h-full rounded-[5px] bg-white/60 border border-dashed border-[#fadae5]" />
          </div>
        )}
      </div>

      <div>
        <p className="text-xs font-bold text-[#1b1b1b] leading-tight">
          {meta[slot].title}
        </p>
        <p className="text-[11px] text-[#99435c] leading-tight mt-0.5">
          {meta[slot].subtitle}
        </p>
      </div>
    </button>
  );
}

export function CameraCrudDialog({
  open,
  onOpenChange,
  cameras,
  onChanged,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cameras: Camera[];
  onChanged: () => Promise<void>;
}) {
  const [editing, setEditing] = useState<Camera | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Camera | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [activeTab, setActiveTab] = useState<"details" | "studio">("details");

  // Form fields
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState(PRESET_IMAGES[0].url);
  const [badgeLabel, setBadgeLabel] = useState("");
  const [badgeVariant, setBadgeVariant] = useState<"soft" | "hot" | "dark-dot">("soft");
  const [badges, setBadges] = useState<CameraBadge[]>([]);
  const [price12, setPrice12] = useState("500");
  const [price34, setPrice34] = useState("470");
  const [priceCustom, setPriceCustom] = useState("450");
  const [layoutSlot, setLayoutSlot] = useState<CameraLayoutSlot>("featured");
  const [cardStyle, setCardStyle] = useState<CameraCardStyle>({});
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState("4");

  // Live preview stage sizing & drag-to-position state
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState(520);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
    scale: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const showForm = creating || Boolean(editing);

  useEffect(() => {
    if (!showForm || !stageRef.current) return;
    const el = stageRef.current;
    const update = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setStageWidth(w);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [showForm, open]);

  const startCreate = () => {
    setEditing(null);
    setCreating(true);
    setActiveTab("details");
    setName("");
    setSlug("");
    setDescription("");
    setImageUrl(PRESET_IMAGES[0].url);
    setBadges([]);
    setBadgeLabel("");
    setPrice12("500");
    setPrice34("470");
    setPriceCustom("450");
    setLayoutSlot("featured");
    setCardStyle({});
    setIsActive(true);
    setSortOrder(String(cameras.length + 1));
  };

  const startEdit = (cam: Camera) => {
    setCreating(false);
    setEditing(cam);
    setActiveTab("details");
    setName(cam.name);
    setSlug(cam.slug);
    setDescription(cam.description);
    setImageUrl(cam.image_url);
    setBadges(cam.badges ?? []);
    setBadgeLabel("");
    setPrice12(String(cam.price_1_2_days));
    setPrice34(String(cam.price_3_4_days));
    setPriceCustom(String(cam.price_custom_days));
    setLayoutSlot(cam.layout_slot);
    setCardStyle(cam.card_style ?? {});
    setIsActive(cam.is_active);
    setSortOrder(String(cam.sort_order));
  };

  const resetForm = () => {
    setEditing(null);
    setCreating(false);
    setActiveTab("details");
  };

  const handleSlotChange = (nextSlot: CameraLayoutSlot) => {
    setLayoutSlot(nextSlot);
    // Clear dimension overrides when switching layout archetypes so new defaults apply cleanly
    setCardStyle((prev) => {
      const next: CameraCardStyle = { ...prev };
      delete next.cardWidth;
      delete next.cardHeight;
      delete next.infoPanelSize;
      if (nextSlot !== "featured") {
        delete next.featuredSide;
      }
      return next;
    });
  };

  const updateStyle = (patch: Partial<CameraCardStyle>) => {
    setCardStyle((prev) => ({ ...prev, ...patch }));
  };

  const resetCardStyle = () => {
    setCardStyle({});
  };

  const handleImageUpload = async (file: File) => {
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "cameras");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setImageUrl(data.url);
      toast.success("Camera image uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingImg(false);
    }
  };

  const addBadge = () => {
    const clean = badgeLabel.trim();
    if (!clean) return;
    setBadges((prev) => [...prev, { label: clean, variant: badgeVariant }]);
    setBadgeLabel("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Camera name is required.");
      setActiveTab("details");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slugify(slug || name),
        description: description.trim(),
        image_url: imageUrl.trim(),
        badges,
        price_1_2_days: Number(price12) || 500,
        price_3_4_days: Number(price34) || 470,
        price_custom_days: Number(priceCustom) || 450,
        layout_slot: layoutSlot,
        card_style: cardStyle,
        is_active: isActive,
        sort_order: Number(sortOrder) || 1,
      };

      const url = editing ? `/api/cameras/${editing.id}` : "/api/cameras";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save camera");

      toast.success(editing ? "Camera updated!" : "Camera added!");
      await onChanged();
      resetForm();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save camera");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/cameras/${deleteTarget.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete camera");
      }
      toast.success(`Deleted ${deleteTarget.name}`);
      setDeleteTarget(null);
      await onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete camera");
    }
  };

  // Determine which side a Featured card will automatically alternate to based on sort_order
  const resolvedFeaturedSide = useMemo<"left" | "right">(() => {
    if (cardStyle.featuredSide === "left" || cardStyle.featuredSide === "right") {
      return cardStyle.featuredSide;
    }
    const orderNum = Number(sortOrder) || 1;
    const otherFeaturedBefore = cameras.filter(
      (c) =>
        c.id !== editing?.id &&
        c.is_active &&
        c.layout_slot === "featured" &&
        c.sort_order < orderNum
    ).length;
    return otherFeaturedBefore % 2 === 0 ? "left" : "right";
  }, [cardStyle.featuredSide, cameras, editing?.id, sortOrder]);

  const defaults = SLOT_DEFAULT_DIMENSIONS[layoutSlot];
  const currentCardWidth = cardStyle.cardWidth ?? defaults.cardWidth;
  const currentCardHeight = cardStyle.cardHeight ?? defaults.cardHeight;
  const currentInfoSize = cardStyle.infoPanelSize ?? defaults.infoPanelSize;
  const currentImageScale = cardStyle.imageScale ?? 100;
  const currentOffsetX = cardStyle.imageOffsetX ?? 0;
  const currentOffsetY = cardStyle.imageOffsetY ?? 0;
  const currentRotate = cardStyle.imageRotate ?? 0;

  const hasCustomStyle = Object.keys(cardStyle).some((k) => {
    const val = cardStyle[k as keyof CameraCardStyle];
    return val !== undefined;
  });

  // Live preview Camera object
  const previewCamera: Camera = {
    id: editing?.id ?? "preview-camera",
    slug: slugify(slug || name || "preview"),
    name: name.trim() || "Camera Name",
    description: description.trim(),
    image_url: imageUrl.trim() || PRESET_IMAGES[0].url,
    badges,
    price_1_2_days: Number(price12) || 500,
    price_3_4_days: Number(price34) || 470,
    price_custom_days: Number(priceCustom) || 450,
    layout_slot: layoutSlot,
    card_style: cardStyle,
    is_active: isActive,
    sort_order: Number(sortOrder) || 1,
    created_at: editing?.created_at ?? new Date().toISOString(),
  };

  // Virtual canvas width/height so desktop proportions scale smoothly inside the preview pane
  const virtualWidth = layoutSlot === "featured" ? 992 : Math.max(currentCardWidth + 80, 520);
  const virtualTopPad = layoutSlot === "featured" ? 40 : 90;
  const virtualBottomPad = 32;
  const virtualHeight = currentCardHeight + virtualTopPad + virtualBottomPad;
  const previewScale = Math.min(0.85, Math.max(0.32, (stageWidth - 32) / virtualWidth));

  // Direct drag-to-reposition handlers for the camera image inside the preview
  const handleImagePointerDown = (e: ReactPointerEvent<HTMLImageElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: currentOffsetX,
      origOffsetY: currentOffsetY,
      scale: previewScale,
    };

    const onMove = (ev: PointerEvent) => {
      if (!dragRef.current) return;
      const dx = Math.round((ev.clientX - dragRef.current.startX) / dragRef.current.scale);
      const dy = Math.round((ev.clientY - dragRef.current.startY) / dragRef.current.scale);
      const nextX = Math.max(-220, Math.min(220, dragRef.current.origOffsetX + dx));
      const nextY = Math.max(-180, Math.min(180, dragRef.current.origOffsetY + dy));
      updateStyle({ imageOffsetX: nextX, imageOffsetY: nextY });
    };

    const onUp = () => {
      dragRef.current = null;
      setIsDragging(false);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(val) => {
          if (!val) resetForm();
          onOpenChange(val);
        }}
      >
        <DialogContent
          className={
            showForm
              ? "max-w-[1160px] w-[calc(100%-1.5rem)] p-0 overflow-hidden gap-0 flex flex-col max-h-[92vh]"
              : "max-w-3xl"
          }
        >
          {!showForm ? (
            <>
              <DialogHeader>
                <DialogTitle>Manage Cameras</DialogTitle>
                <DialogDescription>
                  Full CRUD and visual card studio for your Seepia camera catalog, daily rate
                  tiers, badges, and storefront layout.
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-4">
                <div className="flex justify-end">
                  <Button type="button" variant="seepia" size="sm" onClick={startCreate}>
                    <Plus className="size-4" />
                    <span>Add Camera</span>
                  </Button>
                </div>

                <div className="flex flex-col gap-3">
                  {cameras.map((cam) => (
                    <div
                      key={cam.id}
                      className="rounded-[14px] border-2 border-[#fadae5] bg-[#faf2f5] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="size-16 rounded-[10px] bg-white border border-[#fadae5] flex items-center justify-center p-1.5 shrink-0">
                          <img
                            src={cam.image_url}
                            alt={cam.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#fadae5] text-[#99435c]">
                              #{cam.sort_order}
                            </span>
                            <h3 className="font-bold italic text-lg text-[#1b1b1b] truncate">
                              {cam.name}
                            </h3>
                            <Badge variant="soft" className="text-[11px] py-0 px-2 not-italic">
                              {SLOT_LABELS[cam.layout_slot]}
                            </Badge>
                            {!cam.is_active && <Badge variant="outline">Hidden</Badge>}
                          </div>
                          {cam.description && (
                            <p className="text-xs text-[#99435c] line-clamp-1">
                              {cam.description}
                            </p>
                          )}
                          <p className="text-xs font-semibold text-[#ef6890] mt-1">
                            1-2d: ₱{cam.price_1_2_days} · 3-4d: ₱{cam.price_3_4_days} · Custom: ₱
                            {cam.price_custom_days}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          type="button"
                          variant="seepiaFlatOutline"
                          size="sm"
                          onClick={() => startEdit(cam)}
                        >
                          <Pencil className="size-4" />
                          <span>Customize</span>
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => setDeleteTarget(cam)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <form onSubmit={handleSave} className="flex flex-col h-full max-h-[92vh] overflow-hidden">
              {/* Studio Header */}
              <div className="px-6 py-4 pr-12 border-b border-[#fadae5] bg-[#fffefe] flex flex-wrap items-center justify-between gap-3 shrink-0">
                <DialogHeader className="space-y-0.5">
                  <DialogTitle className="text-xl flex items-center gap-2">
                    <Sparkles className="size-5 text-[#ef6890]" />
                    <span>{editing ? `Customize ${editing.name}` : "Add New Camera"}</span>
                  </DialogTitle>
                  <DialogDescription className="text-xs">
                    Edit details, drag the camera directly on the preview, or fine-tune card and
                    image dimensions in real time.
                  </DialogDescription>
                </DialogHeader>

                {/* Tab Switcher */}
                <div className="inline-flex rounded-full bg-[#fcf0f4] border border-[#fadae5] p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab("details")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      activeTab === "details"
                        ? "bg-[#ef6890] text-white shadow-xs"
                        : "text-[#99435c] hover:text-[#ef6890]"
                    }`}
                  >
                    Details & Pricing
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("studio")}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                      activeTab === "studio"
                        ? "bg-[#ef6890] text-white shadow-xs"
                        : "text-[#99435c] hover:text-[#ef6890]"
                    }`}
                  >
                    <SlidersHorizontal className="size-3.5" />
                    <span>Card & Image Studio</span>
                  </button>
                </div>
              </div>

              {/* Split-Pane Body */}
              <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto lg:overflow-hidden">
                {/* LEFT PANE: Live Interactive Storefront Preview */}
                <div className="lg:col-span-7 seepia-home-bg border-b lg:border-b-0 lg:border-r border-[#fadae5] p-4 flex flex-col justify-between gap-3 min-h-[320px] lg:min-h-0 lg:overflow-y-auto seepia-scrollbar">
                  {/* Preview Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-[#fadae5] px-3 py-1 text-[11px] font-bold text-[#99435c] shadow-2xs">
                        <span className="size-2 rounded-full bg-[#ef6890]" />
                        Live Storefront Preview
                      </span>
                      <span className="rounded-full bg-white/80 border border-[#fadae5] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#99435c]">
                        {currentCardWidth} × {currentCardHeight}px
                      </span>
                      {layoutSlot === "featured" && (
                        <span className="rounded-full bg-white/80 border border-[#fadae5] px-2.5 py-1 text-[11px] font-semibold text-[#ef6890] inline-flex items-center gap-1">
                          <ArrowLeftRight className="size-3" />
                          {resolvedFeaturedSide === "left"
                            ? "Camera Left · Info Right"
                            : "Info Left · Camera Right"}
                        </span>
                      )}
                    </div>

                    {hasCustomStyle && (
                      <button
                        type="button"
                        onClick={resetCardStyle}
                        className="inline-flex items-center gap-1 rounded-full bg-white/90 hover:bg-white border border-[#fadae5] px-2.5 py-1 text-[11px] font-semibold text-[#99435c] hover:text-[#ef6890] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="size-3" />
                        <span>Reset Layout</span>
                      </button>
                    )}
                  </div>

                  {/* Scaled Desktop Card Canvas */}
                  <div
                    ref={stageRef}
                    className="flex-1 w-full flex items-center justify-center rounded-[18px] border border-dashed border-[#ef6890]/35 bg-white/25 overflow-hidden py-3"
                  >
                    <div
                      style={{
                        width: `${virtualWidth * previewScale}px`,
                        height: `${virtualHeight * previewScale}px`,
                      }}
                      className="relative shrink-0"
                    >
                      <div
                        style={{
                          width: `${virtualWidth}px`,
                          height: `${virtualHeight}px`,
                          transform: `scale(${previewScale})`,
                          transformOrigin: "top left",
                          paddingTop: `${virtualTopPad}px`,
                          paddingBottom: `${virtualBottomPad}px`,
                        }}
                        className="seepia-studio-desktop flex items-start justify-center relative"
                      >
                        {/* For Featured cards, show the 992px storefront container guide + breathing space */}
                        {layoutSlot === "featured" ? (
                          <div className="w-full relative">
                            <div
                              className={`pointer-events-none absolute top-0 bottom-0 w-[62px] rounded-[20px] border-2 border-dashed border-[#ef6890]/35 bg-[#ef6890]/8 flex items-center justify-center ${
                                resolvedFeaturedSide === "right" ? "right-0" : "left-0"
                              }`}
                            >
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#ef6890]/70 -rotate-90 whitespace-nowrap">
                                Overhang Space
                              </span>
                            </div>
                            <FeaturedCameraCard
                              camera={previewCamera}
                              side={resolvedFeaturedSide}
                              preview
                              onImagePointerDown={handleImagePointerDown}
                            />
                          </div>
                        ) : layoutSlot === "left" || layoutSlot === "right" ? (
                          <BentoCompactCard
                            camera={previewCamera}
                            variant={layoutSlot}
                            preview
                            onImagePointerDown={handleImagePointerDown}
                          />
                        ) : (
                          <div
                            style={{ width: `${currentCardWidth}px` }}
                            className="mx-auto"
                          >
                            <StandardCameraCard
                              camera={previewCamera}
                              preview
                              onImagePointerDown={handleImagePointerDown}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Hint Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#99435c]">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Move className="size-3.5 text-[#ef6890]" />
                      {isDragging
                        ? `Moving image: X ${currentOffsetX}px, Y ${currentOffsetY}px`
                        : "Tip: Drag the camera image directly to reposition it"}
                    </span>
                    <span className="tabular-nums font-medium opacity-85">
                      Scale {currentImageScale}% · Tilt {currentRotate}°
                    </span>
                  </div>
                </div>

                {/* RIGHT PANE: Controls */}
                <div className="lg:col-span-5 bg-[#fffefe] p-5 flex flex-col gap-4 lg:overflow-y-auto seepia-scrollbar">
                  {activeTab === "details" ? (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1.5">
                          <Label className="text-xs">Camera Name *</Label>
                          <Input
                            required
                            value={name}
                            onChange={(e) => {
                              setName(e.target.value);
                              if (!editing) setSlug(slugify(e.target.value));
                            }}
                            placeholder="Fujifilm XT130 III"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <Label className="text-xs">URL Slug</Label>
                          <Input
                            value={slug}
                            onChange={(e) => setSlug(e.target.value)}
                            placeholder="fujifilm-xt130-iii"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label className="text-xs">Description</Label>
                        <Textarea
                          rows={2}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Compact camera perfect for travel & lifestyle content..."
                        />
                      </div>

                      {/* Pricing Tiers */}
                      <div className="grid grid-cols-3 gap-2.5">
                        <div className="flex flex-col gap-1">
                          <Label className="text-xs">1-2 Days (₱)</Label>
                          <Input
                            type="number"
                            min={0}
                            value={price12}
                            onChange={(e) => setPrice12(e.target.value)}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <Label className="text-xs">3-4 Days (₱)</Label>
                          <Input
                            type="number"
                            min={0}
                            value={price34}
                            onChange={(e) => setPrice34(e.target.value)}
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <Label className="text-xs">4+ Days (₱)</Label>
                          <Input
                            type="number"
                            min={0}
                            value={priceCustom}
                            onChange={(e) => setPriceCustom(e.target.value)}
                          />
                        </div>
                      </div>

                      {/* Camera Image Visual Picker + Upload */}
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Camera Image</Label>
                          <label className="text-xs px-3 py-1 rounded-full border border-dashed border-[#ef6890] bg-[#fcf0f4] text-[#99435c] font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#fadae5]/70 transition-colors">
                            {uploadingImg ? (
                              <Loader2 className="size-3.5 animate-spin text-[#ef6890]" />
                            ) : (
                              <Upload className="size-3.5 text-[#ef6890]" />
                            )}
                            <span>Upload PNG</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleImageUpload(f);
                              }}
                            />
                          </label>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          {PRESET_IMAGES.map((preset) => {
                            const active = imageUrl === preset.url;
                            return (
                              <button
                                key={preset.url}
                                type="button"
                                onClick={() => setImageUrl(preset.url)}
                                className={`rounded-[10px] border-2 p-1.5 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                                  active
                                    ? "border-[#ef6890] bg-[#fcf0f4]"
                                    : "border-[#fadae5] bg-white hover:bg-[#fcf0f4]/50"
                                }`}
                              >
                                <img
                                  src={preset.url}
                                  alt={preset.label}
                                  className="h-9 w-auto object-contain"
                                />
                                <span className="text-[10px] font-semibold text-[#99435c] truncate w-full text-center">
                                  {preset.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <Input
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          placeholder="/equipment-mock/canon_g7x_top.png"
                          className="text-xs"
                        />
                      </div>

                      {/* Badges */}
                      <div className="flex flex-col gap-2">
                        <Label className="text-xs">Badges</Label>
                        {badges.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {badges.map((b, idx) => (
                              <span
                                key={`${b.label}-${idx}`}
                                className="inline-flex items-center gap-1"
                              >
                                <Badge
                                  variant={
                                    b.variant === "hot"
                                      ? "hot"
                                      : b.variant === "dark-dot"
                                        ? "darkDot"
                                        : "soft"
                                  }
                                  className="text-xs py-0.5 px-2.5 gap-1.5"
                                >
                                  {b.variant === "dark-dot" && (
                                    <span className="size-1.5 rounded-full bg-white inline-block" />
                                  )}
                                  {b.label}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setBadges((prev) => prev.filter((_, i) => i !== idx))
                                    }
                                    className="ml-0.5 opacity-80 hover:opacity-100 font-bold cursor-pointer"
                                  >
                                    ×
                                  </button>
                                </Badge>
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-2">
                          <Input
                            value={badgeLabel}
                            onChange={(e) => setBadgeLabel(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addBadge();
                              }
                            }}
                            placeholder="e.g. NEW, Classic"
                            className="flex-1"
                          />
                          <Select
                            value={badgeVariant}
                            onValueChange={(v) =>
                              setBadgeVariant(v as "soft" | "hot" | "dark-dot")
                            }
                          >
                            <SelectTrigger className="w-[125px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="soft">Soft Pink</SelectItem>
                              <SelectItem value="hot">Hot Pink</SelectItem>
                              <SelectItem value="dark-dot">Dark Dot</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button
                            type="button"
                            variant="seepiaFlatOutline"
                            size="sm"
                            onClick={addBadge}
                          >
                            Add
                          </Button>
                        </div>
                      </div>

                      {/* Sort Order & Visibility */}
                      <div className="grid grid-cols-2 gap-3 items-center pt-1">
                        <div className="flex flex-col gap-1">
                          <Label className="text-xs">Display Order</Label>
                          <Input
                            type="number"
                            min={1}
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                          />
                        </div>

                        <div className="flex items-center gap-2.5 pt-4">
                          <Switch
                            checked={isActive}
                            onCheckedChange={setIsActive}
                            id="cam-active"
                          />
                          <Label htmlFor="cam-active" className="text-xs cursor-pointer">
                            Visible on Storefront
                          </Label>
                        </div>
                      </div>

                      {/* Quick jump button to Studio tab */}
                      <button
                        type="button"
                        onClick={() => setActiveTab("studio")}
                        className="mt-1 w-full rounded-[12px] border border-[#fadae5] bg-[#fcf0f4] hover:bg-[#fadae5]/60 px-3.5 py-2.5 text-xs font-semibold text-[#99435c] flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2">
                          <SlidersHorizontal className="size-4 text-[#ef6890]" />
                          Customize Card Size, Layout & Camera Placement
                        </span>
                        <span className="text-[#ef6890] font-bold">Open Studio →</span>
                      </button>
                    </>
                  ) : (
                    <>
                      {/* 1. Visual Layout Slot Picker */}
                      <div className="flex flex-col gap-2">
                        <Label className="text-xs font-bold uppercase tracking-wider text-[#99435c]">
                          1. Card Layout Style
                        </Label>
                        <div className="grid grid-cols-2 gap-2">
                          {(["featured", "left", "right", "standard"] as CameraLayoutSlot[]).map(
                            (slot) => (
                              <LayoutSlotCard
                                key={slot}
                                slot={slot}
                                selected={layoutSlot === slot}
                                onSelect={() => handleSlotChange(slot)}
                              />
                            )
                          )}
                        </div>
                      </div>

                      {/* Featured Side Alternation Control */}
                      {layoutSlot === "featured" && (
                        <div className="flex flex-col gap-1.5 rounded-[12px] bg-[#faf2f5] border border-[#fadae5] p-3">
                          <Label className="text-xs font-semibold text-[#99435c]">
                            Wide Card Side Alignment
                          </Label>
                          <div className="grid grid-cols-3 gap-1.5">
                            {(
                              [
                                { value: "auto", label: "Auto Alternate" },
                                { value: "left", label: "Camera Left" },
                                { value: "right", label: "Camera Right" },
                              ] as const
                            ).map((opt) => {
                              const current = cardStyle.featuredSide ?? "auto";
                              const active = current === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() =>
                                    updateStyle({
                                      featuredSide:
                                        opt.value === "auto" ? undefined : opt.value,
                                    })
                                  }
                                  className={`rounded-[8px] py-1.5 px-2 text-[11px] font-semibold border transition-all cursor-pointer ${
                                    active
                                      ? "bg-[#ef6890] text-white border-[#ef6890]"
                                      : "bg-white text-[#99435c] border-[#fadae5] hover:border-[#ef6890]/50"
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* 2. Camera Image Resize & Position */}
                      <div className="flex flex-col gap-3 rounded-[14px] border border-[#fadae5] bg-[#faf2f5]/60 p-3.5">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-bold uppercase tracking-wider text-[#99435c]">
                            2. Camera Image
                          </Label>
                          <span className="text-[10px] text-[#99435c]">
                            Or drag on preview
                          </span>
                        </div>

                        <SliderControl
                          label="Image Size (Scale)"
                          value={currentImageScale}
                          min={50}
                          max={160}
                          step={1}
                          unit="%"
                          defaultValue={100}
                          onChange={(v) =>
                            updateStyle({ imageScale: v === 100 ? undefined : v })
                          }
                        />

                        <SliderControl
                          label="Horizontal Position (X)"
                          value={currentOffsetX}
                          min={-180}
                          max={180}
                          step={2}
                          unit="px"
                          defaultValue={0}
                          onChange={(v) =>
                            updateStyle({ imageOffsetX: v === 0 ? undefined : v })
                          }
                        />

                        <SliderControl
                          label="Vertical Position (Y)"
                          value={currentOffsetY}
                          min={-140}
                          max={140}
                          step={2}
                          unit="px"
                          defaultValue={0}
                          onChange={(v) =>
                            updateStyle({ imageOffsetY: v === 0 ? undefined : v })
                          }
                        />

                        <SliderControl
                          label="Tilt / Rotation"
                          value={currentRotate}
                          min={-25}
                          max={25}
                          step={1}
                          unit="°"
                          defaultValue={0}
                          onChange={(v) =>
                            updateStyle({ imageRotate: v === 0 ? undefined : v })
                          }
                        />

                        {/* Pink Sticker Shadow Toggle */}
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs font-medium text-[#99435c]">
                            Pink Sticker Shadow
                          </span>
                          <div className="inline-flex rounded-[8px] border border-[#fadae5] bg-white p-0.5 gap-0.5">
                            {(["auto", "on", "off"] as const).map((mode) => {
                              const active = (cardStyle.pinkShadow ?? "auto") === mode;
                              return (
                                <button
                                  key={mode}
                                  type="button"
                                  onClick={() =>
                                    updateStyle({
                                      pinkShadow: mode === "auto" ? undefined : mode,
                                    })
                                  }
                                  className={`px-2.5 py-0.5 rounded-[6px] text-[11px] font-semibold capitalize cursor-pointer transition-colors ${
                                    active
                                      ? "bg-[#ef6890] text-white"
                                      : "text-[#99435c] hover:bg-[#fcf0f4]"
                                  }`}
                                >
                                  {mode}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* 3. Card & Frosted Panel Dimensions */}
                      <div className="flex flex-col gap-3 rounded-[14px] border border-[#fadae5] bg-[#faf2f5]/60 p-3.5">
                        <Label className="text-xs font-bold uppercase tracking-wider text-[#99435c]">
                          3. Card Dimensions
                        </Label>

                        <SliderControl
                          label="Overall Card Width"
                          value={currentCardWidth}
                          min={layoutSlot === "featured" ? 640 : 300}
                          max={layoutSlot === "featured" ? 992 : 680}
                          step={4}
                          unit="px"
                          defaultValue={defaults.cardWidth}
                          onChange={(v) =>
                            updateStyle({
                              cardWidth: v === defaults.cardWidth ? undefined : v,
                            })
                          }
                        />

                        <SliderControl
                          label="Overall Card Height"
                          value={currentCardHeight}
                          min={280}
                          max={640}
                          step={4}
                          unit="px"
                          defaultValue={defaults.cardHeight}
                          onChange={(v) =>
                            updateStyle({
                              cardHeight: v === defaults.cardHeight ? undefined : v,
                            })
                          }
                        />

                        <SliderControl
                          label={
                            layoutSlot === "featured"
                              ? "Frosted Info Card Width"
                              : "Frosted Info Card Height"
                          }
                          value={currentInfoSize}
                          min={layoutSlot === "featured" ? 240 : 220}
                          max={layoutSlot === "featured" ? 440 : 400}
                          step={4}
                          unit="px"
                          defaultValue={defaults.infoPanelSize}
                          onChange={(v) =>
                            updateStyle({
                              infoPanelSize: v === defaults.infoPanelSize ? undefined : v,
                            })
                          }
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="px-6 py-3.5 border-t border-[#fadae5] bg-[#fffefe] flex items-center justify-between gap-3 shrink-0">
                <p className="text-xs text-[#99435c] hidden sm:block">
                  Order <span className="font-bold">#{sortOrder || 1}</span> ·{" "}
                  <span className="font-bold">{SLOT_LABELS[layoutSlot]}</span>
                </p>
                <div className="flex items-center gap-2.5 ml-auto">
                  <Button
                    type="button"
                    variant="seepiaFlatOutline"
                    size="sm"
                    onClick={resetForm}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="seepia" size="sm" disabled={saving}>
                    {saving ? <Loader2 className="size-4 animate-spin" /> : null}
                    <span>{editing ? "Save Changes" : "Create Camera"}</span>
                  </Button>
                </div>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleteTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this camera along with its associated bookings and
              blocked dates.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete Camera</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
