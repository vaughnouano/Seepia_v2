"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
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
import type { Camera, CameraBadge, CameraLayoutSlot } from "@/types/seepia";

const PRESET_IMAGES = [
  { label: "Canon G7X Mark III", url: "/equipment-mock/canon_g7x_top.png" },
  { label: "DJI OSMO Pocket 4", url: "/equipment-mock/dji-osmo-pocket-4-front.png" },
  { label: "Kodak FZ55 PIXPRO", url: "/equipment-mock/kodak-fz55-pixpro-front.png" },
];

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
  const [layoutSlot, setLayoutSlot] = useState<CameraLayoutSlot>("standard");
  const [isActive, setIsActive] = useState(true);
  const [sortOrder, setSortOrder] = useState("4");

  const startCreate = () => {
    setEditing(null);
    setCreating(true);
    setName("");
    setSlug("");
    setDescription("");
    setImageUrl(PRESET_IMAGES[0].url);
    setBadges([]);
    setBadgeLabel("");
    setPrice12("500");
    setPrice34("470");
    setPriceCustom("450");
    setLayoutSlot("standard");
    setIsActive(true);
    setSortOrder(String(cameras.length + 1));
  };

  const startEdit = (cam: Camera) => {
    setCreating(false);
    setEditing(cam);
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
    setIsActive(cam.is_active);
    setSortOrder(String(cam.sort_order));
  };

  const resetForm = () => {
    setEditing(null);
    setCreating(false);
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

  const showForm = creating || Boolean(editing);

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(val) => {
          if (!val) resetForm();
          onOpenChange(val);
        }}
      >
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {editing ? `Edit ${editing.name}` : creating ? "Add New Camera" : "Manage Cameras"}
            </DialogTitle>
            <DialogDescription>
              Full CRUD for your Seepia camera catalog, daily rate tiers, badges, and storefront
              visibility.
            </DialogDescription>
          </DialogHeader>

          {!showForm ? (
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
                          <h3 className="font-bold italic text-lg text-[#1b1b1b] truncate">
                            {cam.name}
                          </h3>
                          {!cam.is_active && <Badge variant="outline">Hidden</Badge>}
                        </div>
                        <p className="text-xs text-[#99435c] line-clamp-1">{cam.description}</p>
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
                        <span>Edit</span>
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
          ) : (
            <form onSubmit={handleSave} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-sm">Camera Name *</Label>
                  <Input
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (!editing) setSlug(slugify(e.target.value));
                    }}
                    placeholder="Sony ZV-1 II"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-sm">URL Slug</Label>
                  <Input
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="sony-zv-1-ii"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-sm">Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Compact vlogging camera perfect for travel..."
                />
              </div>

              {/* Pricing Tiers */}
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-sm">1-2 Days (₱/day)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={price12}
                    onChange={(e) => setPrice12(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-sm">3-4 Days (₱/day)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={price34}
                    onChange={(e) => setPrice34(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-sm">Custom 4+ (₱/day)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={priceCustom}
                    onChange={(e) => setPriceCustom(e.target.value)}
                  />
                </div>
              </div>

              {/* Image URL + Preset + Upload */}
              <div className="flex flex-col gap-2">
                <Label className="text-sm">Camera Image</Label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_IMAGES.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setImageUrl(preset.url)}
                      className={`text-xs px-3 py-1.5 rounded-full border cursor-pointer transition-colors ${
                        imageUrl === preset.url
                          ? "bg-[#ef6890] text-white border-[#ef6890]"
                          : "bg-[#fcf0f4] text-[#99435c] border-[#fadae5]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                  <label className="text-xs px-3 py-1.5 rounded-full border border-dashed border-[#99435c] bg-white text-[#99435c] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#fcf0f4]">
                    {uploadingImg ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    <span>Upload Image</span>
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
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/equipment-mock/canon_g7x_top.png"
                />
              </div>

              {/* Badges */}
              <div className="flex flex-col gap-2">
                <Label className="text-sm">Badges</Label>
                <div className="flex flex-wrap gap-2">
                  {badges.map((b, idx) => (
                    <span
                      key={`${b.label}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#fadae5] px-3 py-1 text-xs font-semibold text-[#99435c]"
                    >
                      {b.label} ({b.variant})
                      <button
                        type="button"
                        onClick={() => setBadges((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-[#ef326a] font-bold cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={badgeLabel}
                    onChange={(e) => setBadgeLabel(e.target.value)}
                    placeholder="e.g. Personal Favorite, NEW"
                    className="flex-1"
                  />
                  <Select
                    value={badgeVariant}
                    onValueChange={(v) => setBadgeVariant(v as "soft" | "hot" | "dark-dot")}
                  >
                    <SelectTrigger className="w-[140px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="soft">Soft Pink</SelectItem>
                      <SelectItem value="hot">Hot Pink</SelectItem>
                      <SelectItem value="dark-dot">Dark Dot</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button type="button" variant="seepiaFlatOutline" size="sm" onClick={addBadge}>
                    Add
                  </Button>
                </div>
              </div>

              {/* Layout Slot, Sort Order & Active */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-sm">Home Layout Slot</Label>
                  <Select
                    value={layoutSlot}
                    onValueChange={(v) => setLayoutSlot(v as CameraLayoutSlot)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="featured">Featured (Wide Card)</SelectItem>
                      <SelectItem value="left">Bento Left (Narrow)</SelectItem>
                      <SelectItem value="right">Bento Right (Wide)</SelectItem>
                      <SelectItem value="standard">Standard Grid (2-Col)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-sm">Sort Order</Label>
                  <Input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                  />
                </div>

                <div className="flex items-center gap-3 pt-5">
                  <Switch checked={isActive} onCheckedChange={setIsActive} id="cam-active" />
                  <Label htmlFor="cam-active" className="text-sm cursor-pointer">
                    Visible on Storefront
                  </Label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#fadae5]">
                <Button type="button" variant="seepiaFlatOutline" size="sm" onClick={resetForm}>
                  Cancel
                </Button>
                <Button type="submit" variant="seepia" size="sm" disabled={saving}>
                  {saving ? <Loader2 className="size-4 animate-spin" /> : null}
                  <span>{editing ? "Save Changes" : "Create Camera"}</span>
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)}>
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
