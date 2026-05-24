"use client";

import { ClothingItem } from "@/db/schema";
import Image from "next/image";
import { useState } from "react";
import { deleteClothingItem, updateClothingItem } from "@/app/actions/manage-clothing";
import { markItemAvailable, markItemUnavailable } from "@/app/actions/availability";
import { useRouter } from "next/navigation";
import { Layers, MapPin, Thermometer, Pencil, Trash2, Loader2 } from "lucide-react";

interface EditModalProps {
  item: ClothingItem;
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

function EditModal({ item, isOpen, onClose, onSave }: EditModalProps) {
  const [formData, setFormData] = useState({
    category: item.category,
    layerLevel: item.layerLevel,
    colorHex: item.colorHex,
    style: item.style,
    weatherSuitability: item.weatherSuitability,
    locationName: item.locationName,
    pattern: item.pattern || "solid",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    const result = await updateClothingItem(item.id, formData);

    if (result.success) {
      onSave();
      onClose();
    } else {
      setError(result.error || "Failed to update item");
    }

    setIsSaving(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-bg border border-border rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Edit Item</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-lg transition-colors"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Category */}
            <div>
              <label className="block text-sm font-medium mb-2">Category</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-bg"
                required
              />
            </div>

            {/* Style */}
            <div>
              <label className="block text-sm font-medium mb-2">Style</label>
              <input
                type="text"
                value={formData.style}
                onChange={(e) =>
                  setFormData({ ...formData, style: e.target.value })
                }
                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-bg"
                required
              />
            </div>

            {/* Pattern */}
            <div>
              <label className="block text-sm font-medium mb-2">Pattern</label>
              <select
                value={formData.pattern}
                onChange={(e) =>
                  setFormData({ ...formData, pattern: e.target.value })
                }
                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-bg"
                required
              >
                <option value="solid">Solid</option>
                <option value="striped">Striped</option>
                <option value="plaid">Plaid</option>
                <option value="checkered">Checkered</option>
                <option value="floral">Floral</option>
                <option value="graphic">Graphic</option>
                <option value="polka dot">Polka Dot</option>
                <option value="herringbone">Herringbone</option>
                <option value="houndstooth">Houndstooth</option>
                <option value="paisley">Paisley</option>
                <option value="abstract">Abstract</option>
              </select>
            </div>

            {/* Color */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Color (Hex)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.colorHex}
                  onChange={(e) =>
                    setFormData({ ...formData, colorHex: e.target.value })
                  }
                  className="flex-1 px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-bg"
                  placeholder="#FF5733"
                  required
                />
                <input
                  type="color"
                  value={formData.colorHex}
                  onChange={(e) =>
                    setFormData({ ...formData, colorHex: e.target.value })
                  }
                  className="w-16 h-10 border border-border rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Layer Level */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Layer Level ({formData.layerLevel})
              </label>
              <input
                type="range"
                min="0"
                max="4"
                value={formData.layerLevel}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    layerLevel: Number(e.target.value),
                  })
                }
                className="w-full h-2 bg-border rounded-lg appearance-none cursor-pointer accent-accent"
              />
              <div className="text-xs text-subtle mt-2 p-2 bg-muted rounded border border-border">
                <strong>
                  {formData.layerLevel === 0 && "Layer 0 (Base): Underwear, undershirts, base layers"}
                  {formData.layerLevel === 1 && "Layer 1 (Light): Shirts, t-shirts, polos, blouses"}
                  {formData.layerLevel === 2 && "Layer 2 (Mid): Sweaters, cardigans, light jackets"}
                  {formData.layerLevel === 3 && "Layer 3 (Bottom): Pants, jeans, skirts, shorts"}
                  {formData.layerLevel === 4 && "Layer 4 (Coat): Heavy jackets, winter coats, blazers"}
                </strong>
              </div>
            </div>

            {/* Weather Suitability */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Weather Suitability ({formData.weatherSuitability}/10)
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={formData.weatherSuitability}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    weatherSuitability: Number(e.target.value),
                  })
                }
                className="w-full h-2 bg-border rounded-lg appearance-none cursor-pointer accent-accent"
              />
              <div className="flex justify-between text-xs text-subtle mt-1">
                <span>Hot (1)</span>
                <span>Cold (10)</span>
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium mb-2">Location</label>
              <input
                type="text"
                value={formData.locationName}
                onChange={(e) =>
                  setFormData({ ...formData, locationName: e.target.value })
                }
                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-bg"
                required
              />
            </div>

            {error && (
              <div className="p-3 bg-muted border border-border rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 bg-accent text-white px-4 py-2 rounded-lg hover:opacity-90 disabled:opacity-50 transition-all"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function ClothingItemCard({ item }: { item: ClothingItem }) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isMarkingClean, setIsMarkingClean] = useState(false);
  const [isSendingToLaundry, setIsSendingToLaundry] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this item?")) {
      return;
    }

    setIsDeleting(true);
    const result = await deleteClothingItem(item.id);

    if (result.success) {
      router.refresh();
    } else {
      alert(result.error || "Failed to delete item");
      setIsDeleting(false);
    }
  };

  const handleMarkClean = async () => {
    setIsMarkingClean(true);

    try {
      console.log("Marking item as clean:", item.id);
      const result = await markItemAvailable(item.id);
      console.log("Mark as clean result:", result);

      if (result.success) {
        // Force a hard refresh
        window.location.reload();
      } else {
        alert(result.error || "Failed to mark item as clean");
        setIsMarkingClean(false);
      }
    } catch (error) {
      console.error("Error in handleMarkClean:", error);
      alert("An error occurred while marking item as clean");
      setIsMarkingClean(false);
    }
  };

  const handleSendToLaundry = async () => {
    setIsSendingToLaundry(true);

    try {
      console.log("Sending item to laundry:", item.id);
      const result = await markItemUnavailable(item.id);
      console.log("Send to laundry result:", result);

      if (result.success) {
        // Force a hard refresh
        window.location.reload();
      } else {
        alert(result.error || "Failed to send item to laundry");
        setIsSendingToLaundry(false);
      }
    } catch (error) {
      console.error("Error in handleSendToLaundry:", error);
      alert("An error occurred while sending item to laundry");
      setIsSendingToLaundry(false);
    }
  };

  const handleSave = () => {
    router.refresh();
  };

  const isInLaundry = item.isAvailable === false;

  return (
    <>
      <div className={`border rounded-lg overflow-hidden bg-muted/50 transition-colors relative ${
        isInLaundry ? "border-subtle opacity-60" : "border-border hover:border-accent"
      }`}>
        {/* Laundry Badge */}
        {isInLaundry && (
          <div className="absolute top-0 left-0 right-0 bg-subtle/90 text-bg text-xs font-bold py-1 px-3 text-center z-10">
            IN LAUNDRY
          </div>
        )}

        <div className="relative aspect-square">
          <Image
            src={item.imagePath}
            alt={item.category}
            fill
            className="object-cover"
          />
          <div
            className="absolute top-3 right-3 w-8 h-8 rounded-full border-2 border-bg"
            style={{ backgroundColor: item.colorHex }}
          />

          {/* Edit/Delete buttons */}
          <div className={`absolute left-3 flex gap-2 ${isInLaundry ? "top-10" : "top-3"}`}>
            <button
              onClick={() => setIsEditOpen(true)}
              className="p-2 bg-bg/80 backdrop-blur-sm border border-border rounded-lg hover:bg-accent hover:text-white hover:border-accent transition-all"
              title="Edit item"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="p-2 bg-bg/80 backdrop-blur-sm border border-border rounded-lg hover:bg-red-500 hover:text-white hover:border-red-500 transition-all disabled:opacity-50"
              title="Delete item"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-3">
          <div>
            <h3 className="font-bold text-lg capitalize">{item.category}</h3>
            <p className="text-sm text-subtle capitalize">{item.style}</p>
            {item.pattern && item.pattern !== "solid" && (
              <p className="text-xs text-subtle capitalize">({item.pattern})</p>
            )}
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-subtle">
              <Layers className="w-4 h-4 text-accent" />
              <span>Layer {item.layerLevel}</span>
            </div>

            <div className="flex items-center gap-2 text-subtle">
              <Thermometer className="w-4 h-4 text-accent" />
              <span>Weather: {item.weatherSuitability}/10</span>
            </div>

            <div className="flex items-center gap-2 text-subtle">
              <MapPin className="w-4 h-4 text-accent" />
              <span className="truncate">{item.locationName}</span>
            </div>
          </div>

          {/* Mark as Clean button for items in laundry */}
          {isInLaundry && (
            <button
              onClick={handleMarkClean}
              disabled={isMarkingClean}
              className="mt-3 w-full bg-accent hover:opacity-90 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2 text-sm"
            >
              {isMarkingClean ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Marking...
                </>
              ) : (
                "✓ Mark as Clean"
              )}
            </button>
          )}

          {/* Send to Laundry button for available items */}
          {!isInLaundry && (
            <button
              onClick={handleSendToLaundry}
              disabled={isSendingToLaundry}
              className="mt-3 w-full bg-orange-500 hover:opacity-90 disabled:opacity-50 text-white font-semibold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2 text-sm"
            >
              {isSendingToLaundry ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "🧺 Send to Laundry"
              )}
            </button>
          )}
        </div>
      </div>

      <EditModal
        item={item}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSave={handleSave}
      />
    </>
  );
}
