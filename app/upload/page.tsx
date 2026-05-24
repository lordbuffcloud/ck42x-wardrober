"use client";

import { uploadClothingItem } from "@/app/actions/upload-clothing";
import { Camera, Upload, Loader2, CheckCircle, XCircle, ArrowLeft } from "lucide-react";
import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";

export default function UploadPage() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [locationName, setLocationName] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
      setMessage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsUploading(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    const result = await uploadClothingItem(formData);

    setIsUploading(false);

    if (result.success) {
      setMessage({
        type: "success",
        text: "Clothing item added successfully!",
      });
      setSelectedImage(null);
      setLocationName("");
      formRef.current?.reset();
    } else {
      setMessage({
        type: "error",
        text: result.error || "Failed to upload item",
      });
    }
  };

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </Link>
        </div>

        <div className="border border-border rounded-lg p-6 md:p-8 bg-muted/50 hover:border-accent transition-colors">
          <div className="flex items-center gap-3 mb-6">
            <Camera className="w-6 h-6 text-accent" />
            <div>
              <h1 className="text-2xl font-bold">
                Add Clothing Item
              </h1>
              <p className="text-sm text-subtle">
                Upload a photo to analyze and catalog
              </p>
            </div>
          </div>

          <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
            {/* Image Upload Area */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Clothing Photo
              </label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-lg p-8 transition-all cursor-pointer ${
                  selectedImage
                    ? "border-accent bg-muted"
                    : "border-border hover:border-accent"
                }`}
              >
                {selectedImage ? (
                  <div className="space-y-4">
                    <div className="relative w-full aspect-square max-w-sm mx-auto rounded-lg overflow-hidden">
                      <Image
                        src={selectedImage}
                        alt="Preview"
                        fill
                        className="object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedImage(null);
                        if (formRef.current) {
                          formRef.current.reset();
                        }
                      }}
                      className="w-full py-2 text-sm text-accent hover:opacity-80 font-medium transition-opacity"
                    >
                      Change Image
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <Upload className="w-12 h-12 text-subtle mx-auto mb-4" />
                    <p className="font-medium mb-1">
                      Tap to upload or take a photo
                    </p>
                    <p className="text-sm text-subtle">
                      PNG, JPG up to 10MB
                    </p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  name="image"
                  accept="image/*"
                  capture="environment"
                  onChange={handleImageChange}
                  className="hidden"
                  required
                />
              </div>
            </div>

            {/* Location Name Field */}
            <div>
              <label
                htmlFor="locationName"
                className="block text-sm font-medium mb-2"
              >
                Location Name
              </label>
              <input
                type="text"
                id="locationName"
                name="locationName"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="e.g., Main Closet, Bedroom Dresser, Storage Box A"
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-bg"
                required
              />
              <p className="mt-2 text-xs text-subtle">
                Where is this item stored in your home?
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isUploading || !selectedImage}
              className="w-full bg-accent hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing & Saving...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Add to Wardrobe
                </>
              )}
            </button>
          </form>

          {/* Status Messages */}
          {message && (
            <div
              className={`mt-6 p-4 rounded-lg border flex items-start gap-3 ${
                message.type === "success"
                  ? "bg-muted border-accent"
                  : "bg-muted border-border"
              }`}
            >
              {message.type === "success" ? (
                <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-medium">
                  {message.type === "success" ? "Success!" : "Error"}
                </p>
                <p className="text-sm text-subtle">
                  {message.text}
                </p>
              </div>
            </div>
          )}

          {/* Info Box */}
          <div className="mt-6 p-4 border border-border rounded-lg bg-muted">
            <p className="text-sm text-subtle">
              <span className="font-semibold text-fg">How it works:</span> Upload a
              photo of your clothing item. Our AI will automatically analyze the
              category, style, color, and weather suitability to help you
              organize your wardrobe.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
