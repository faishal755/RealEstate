"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Nav from "@/components.tsx/Nav";
import Footer from "@/components.tsx/Footer";
import { formatINR } from "@/lib/formatPrice";
import axios from "axios";
import {
  Building2,
  CheckCircle2,
  CircleDashed,
  ImagePlus,
  Info,
  MapPin,
  Sparkles,
  Trash2,
  UploadCloud,
} from "lucide-react";

const AMENITIES_LIST = [
  "24/7 Security",
  "Covered Parking",
  "Power Backup",
  "Gymnasium",
  "Swimming Pool",
  "Clubhouse",
  "Children Play Area",
  "High Speed Elevators",
  "Jogging Track",
  "Gated Community",
  "Intercom Facility",
  "Water Storage",
];

export default function NewPropertyPage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  // Form Fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [propertyType, setPropertyType] = useState<"apartment" | "villa" | "plot" | "commercial">("apartment");
  const [listingType, setListingType] = useState<"sale" | "rent">("sale");
  const [bhk, setBhk] = useState(2);
  const [bathrooms, setBathrooms] = useState(2);
  const [price, setPrice] = useState("");
  const [areaSqFt, setAreaSqFt] = useState("");
  const [city, setCity] = useState("");
  const [locality, setLocality] = useState("");
  const [address, setAddress] = useState("");
  const [possessionStatus, setPossessionStatus] = useState<"ready" | "under_construction">("ready");
  const [furnishing, setFurnishing] = useState<"unfurnished" | "semi" | "furnished">("semi");
  const [amenities, setAmenities] = useState<string[]>([]);

  // Images state (files selected for upload & preview URLs)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const newFiles = Array.from(e.target.files);

    if (selectedFiles.length + newFiles.length > 4) {
      setErrorMsg("Specification limit: Maximum 4 photos allowed per property.");
      return;
    }

    setErrorMsg("");
    const combinedFiles = [...selectedFiles, ...newFiles].slice(0, 4);
    setSelectedFiles(combinedFiles);

    const newPreviews = combinedFiles.map((file) => URL.createObjectURL(file));
    setPreviewUrls(newPreviews);
  };

  const handleRemoveImage = (index: number) => {
    const updatedFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(updatedFiles);

    const updatedPreviews = previewUrls.filter((_, i) => i !== index);
    setPreviewUrls(updatedPreviews);
  };

  const toggleAmenity = (amenity: string) => {
    if (amenities.includes(amenity)) {
      setAmenities(amenities.filter((a) => a !== amenity));
    } else {
      setAmenities([...amenities, amenity]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!session?.user) {
      setErrorMsg("Please sign in first to list your property.");
      return;
    }

    if (!title || !description || !price || !areaSqFt || !city || !locality || !address) {
      setErrorMsg("Please fill in all required fields.");
      return;
    }

    if (selectedFiles.length === 0) {
      setErrorMsg("Please upload at least 1 property image (max 4).");
      return;
    }

    setLoading(true);

    try {
      // 1. Upload Images to CDN via /api/upload
      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append("images", file);
      });

      const uploadRes = await axios.post("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const uploadedImageUrls = uploadRes.data.urls;

      // 2. Create Property Record via /api/properties
      const propertyData = {
        title,
        description,
        propertyType,
        listingType,
        bhk: propertyType === "plot" ? 0 : Number(bhk),
        bathrooms: propertyType === "plot" ? 0 : Number(bathrooms),
        price: Number(price),
        areaSqFt: Number(areaSqFt),
        city,
        locality,
        address,
        possessionStatus,
        furnishing,
        amenities,
        images: uploadedImageUrls,
      };

      const res = await axios.post("/api/properties", propertyData);
      const newPropertyId = res.data.property._id;

      router.push(`/properties/${newPropertyId}`);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(
        err.response?.data?.message || "Failed to create property listing. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col">
      <Nav />
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 w-full pt-28 pb-16">
        <div className="mb-8">
          <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold uppercase tracking-wider">
            Property Owner Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
            Post a New Property
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Fill in your property details and upload up to 4 high-resolution photos.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            *{errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* SECTION 1: BASIC INFORMATION */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Building2 className="w-4 h-4 text-green-600" />
              Basic Information
            </h2>

            {/* Listing Type & Property Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  I want to *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setListingType("sale")}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      listingType === "sale"
                        ? "bg-green-600 text-white border-green-600 shadow-sm"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    Sell Property
                  </button>
                  <button
                    type="button"
                    onClick={() => setListingType("rent")}
                    className={`py-2 rounded-xl text-xs font-bold border transition ${
                      listingType === "rent"
                        ? "bg-green-600 text-white border-green-600 shadow-sm"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    Rent Out
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Property Type *
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:border-green-500"
                >
                  <option value="apartment">Apartment / Flat</option>
                  <option value="villa">Independent Villa / House</option>
                  <option value="plot">Residential Plot / Land</option>
                  <option value="commercial">Commercial Space</option>
                </select>
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Property Title *
              </label>
              <input
                type="text"
                placeholder="e.g. Spacious 3 BHK Sea View Apartment in Worli"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:border-green-500"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Detailed Description *
              </label>
              <textarea
                rows={4}
                placeholder="Describe key highlights, neighborhood connectivity, ventilation, parking, etc."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:border-green-500"
                required
              />
            </div>
          </div>

          {/* SECTION 2: PRICING & PROPERTY SPECS */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Pricing & Specifications
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Price with Live INR Formatting */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Expected Price (₹ in INR) *
                </label>
                <input
                  type="number"
                  placeholder="e.g. 7500000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:border-green-500"
                  required
                />
                {price && (
                  <p className="mt-1 text-xs text-green-600 font-bold">
                    Estimated: {formatINR(Number(price), listingType)}
                  </p>
                )}
              </div>

              {/* Area in Sq.Ft. */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Super Built-up Area (Sq.Ft.) *
                </label>
                <input
                  type="number"
                  placeholder="e.g. 1450"
                  value={areaSqFt}
                  onChange={(e) => setAreaSqFt(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:border-green-500"
                  required
                />
              </div>

              {/* BHK (Hidden for plots) */}
              {propertyType !== "plot" && (
                <>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Bedrooms (BHK) *
                    </label>
                    <select
                      value={bhk}
                      onChange={(e) => setBhk(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:border-green-500"
                    >
                      <option value={1}>1 BHK</option>
                      <option value={2}>2 BHK</option>
                      <option value={3}>3 BHK</option>
                      <option value={4}>4 BHK</option>
                      <option value={5}>5+ BHK</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Bathrooms *
                    </label>
                    <select
                      value={bathrooms}
                      onChange={(e) => setBathrooms(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:border-green-500"
                    >
                      <option value={1}>1 Bathroom</option>
                      <option value={2}>2 Bathrooms</option>
                      <option value={3}>3 Bathrooms</option>
                      <option value={4}>4+ Bathrooms</option>
                    </select>
                  </div>
                </>
              )}

              {/* Furnishing */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Furnishing Status
                </label>
                <select
                  value={furnishing}
                  onChange={(e) => setFurnishing(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:border-green-500"
                >
                  <option value="unfurnished">Unfurnished</option>
                  <option value="semi">Semi-Furnished</option>
                  <option value="furnished">Fully Furnished</option>
                </select>
              </div>

              {/* Possession */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Possession Status
                </label>
                <select
                  value={possessionStatus}
                  onChange={(e) => setPossessionStatus(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:border-green-500"
                >
                  <option value="ready">Ready to Move</option>
                  <option value="under_construction">Under Construction</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 3: LOCATION DETAILS */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <MapPin className="w-4 h-4 text-emerald-600" />
              Location Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Mumbai, Bengaluru"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:border-green-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Locality / Landmark *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Whitefield, Bandra West"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:border-green-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Exact Street Address *
              </label>
              <input
                type="text"
                placeholder="e.g. Tower 4, Flat 1202, Sapphire Greens, Palm Beach Road"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 outline-none focus:border-green-500"
                required
              />
            </div>
          </div>

          {/* SECTION 4: AMENITIES */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Amenities & Facilities
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {AMENITIES_LIST.map((item) => {
                const checked = amenities.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleAmenity(item)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-medium border text-left transition ${
                      checked
                        ? "bg-green-50 border-green-500 text-green-700 font-semibold"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                        checked
                          ? "bg-green-600 border-green-600 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {checked && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SECTION 5: PHOTOS UPLOAD (MAX 4 SPECIFICATION) */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-green-600" />
                Upload Property Photos
              </h2>
              <span className="text-xs font-bold text-green-600 bg-green-50 px-2.5 py-1 rounded-lg">
                {selectedFiles.length} of 4 photos
              </span>
            </div>

            <p className="text-xs text-slate-500">
              According to project specifications, each property listing supports up to <b>4 high-resolution images</b> stored on the CDN.
            </p>

            {/* Upload Dropzone */}
            {selectedFiles.length < 4 && (
              <label className="border-2 border-dashed border-slate-300 hover:border-green-500 bg-slate-50 hover:bg-green-50/30 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center cursor-pointer transition text-center">
                <ImagePlus className="w-8 h-8 text-slate-400 mb-2" />
                <span className="text-xs font-bold text-slate-700">
                  Click to select photos
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5">
                  PNG, JPG, WEBP up to 5MB each (Max 4 photos)
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </label>
            )}

            {/* Thumbnail Previews */}
            {previewUrls.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {previewUrls.map((url, index) => (
                  <div
                    key={index}
                    className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 group bg-slate-100"
                  >
                    <img
                      src={url}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/70 hover:bg-rose-600 text-white transition shadow-sm"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    {index === 0 && (
                      <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-green-600 text-white text-[10px] font-bold">
                        Cover
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SUBMIT BUTTON */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold shadow-lg shadow-green-500/20 transition flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <CircleDashed className="w-4 h-4 animate-spin" />
                  Publishing Listing...
                </>
              ) : (
                "Publish Property"
              )}
            </button>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
}
