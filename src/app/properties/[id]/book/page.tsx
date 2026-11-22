"use client";
import React, { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import dynamic from "next/dynamic";
import Nav from "@/components.tsx/Nav";
import Footer from "@/components.tsx/Footer";
import AuthModel from "@/components.tsx/AuthModel";
import { formatINR } from "@/lib/formatPrice";
import axios from "axios";
import {
  Calendar,
  CheckCircle2,
  CircleDashed,
  Clock,
  Compass,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";

// Dynamically import Leaflet PropertyMap to prevent SSR issues
const PropertyMap = dynamic(() => import("@/components.tsx/PropertyMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[360px] bg-slate-100 rounded-3xl animate-pulse flex flex-col items-center justify-center text-slate-400 text-xs font-semibold gap-2 border border-slate-200">
      <CircleDashed className="w-6 h-6 animate-spin text-green-600" />
      <span>Loading interactive Leaflet map...</span>
    </div>
  ),
});

const TIME_SLOTS = [
  { label: "Morning Slot", time: "10:00 AM - 01:00 PM" },
  { label: "Afternoon / Evening Slot", time: "02:00 PM - 06:00 PM" },
];

function BookViewingContent() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();

  const [property, setProperty] = useState<any>(null);
  const [loadingProperty, setLoadingProperty] = useState(true);

  // Form states (Guest & Auth)
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("10:00 AM - 01:00 PM");
  const [notes, setNotes] = useState("");

  const [authOpen, setAuthOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [minDateString, setMinDateString] = useState("");

  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setMinDateString(tomorrow.toISOString().split("T")[0]);
  }, []);

  // Autofill if session exists
  useEffect(() => {
    if (session?.user) {
      if (session.user.name && !guestName) setGuestName(session.user.name);
      if (session.user.email && !guestEmail) setGuestEmail(session.user.email);
    }
  }, [session]);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoadingProperty(true);
        const { data } = await axios.get(`/api/properties/${params.id}`);
        setProperty(data.property);
      } catch (err: any) {
        setErrorMsg("Failed to load property details.");
      } finally {
        setLoadingProperty(false);
      }
    };

    if (params.id) {
      fetchProperty();
    }
  }, [params.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const isAuth = Boolean(session?.user);
    const effectiveName = isAuth ? session?.user?.name : guestName.trim();
    const effectiveEmail = isAuth ? session?.user?.email : guestEmail.trim();

    if (!effectiveName || !effectiveEmail || !phone.trim()) {
      setErrorMsg("Please provide your full name, email, and contact phone number.");
      return;
    }

    if (!visitDate) {
      setErrorMsg("Please select a preferred visit date.");
      return;
    }

    setSubmitting(true);

    try {
      await axios.post("/api/appointments", {
        propertyId: params.id,
        guestName: effectiveName,
        guestEmail: effectiveEmail,
        guestPhone: phone.trim(),
        phone: phone.trim(),
        visitDate,
        timeSlot,
        notes: notes.trim(),
      });

      setIsSuccess(true);
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message || "Failed to schedule viewing appointment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingProperty) {
    return (
      <div className="w-full min-h-screen bg-slate-50 flex flex-col">
        <Nav />
        <div className="flex-1 flex items-center justify-center">
          <CircleDashed className="w-8 h-8 animate-spin text-green-600" />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col">
      <Nav />
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 w-full pt-28 pb-16">
        {/* SUCCESS CONFIRMATION STATE */}
        {isSuccess ? (
          <div className="max-w-xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 text-center shadow-lg">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-[11px] font-bold uppercase tracking-wider">
              Status: Pending Confirmation
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-3">
              Viewing Request Submitted!
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
              Your visit request for <b>{property?.title}</b> on <b>{visitDate}</b> (<b>{timeSlot}</b>) has been recorded. The property owner will review and confirm your slot within 24 hours.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => router.push("/dashboard?tab=appointments")}
                className="px-6 py-3 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs shadow-md shadow-green-500/20 transition"
              >
                Track in My Dashboard
              </button>
              <button
                onClick={() => router.push("/properties")}
                className="px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
              >
                Browse Other Properties
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* PROPERTY SUMMARY BANNER */}
              <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm h-fit space-y-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-green-700 bg-green-50 px-2.5 py-1 rounded-md">
                  Selected Property
                </span>

                {property?.images?.[0] && (
                  <div className="aspect-video rounded-2xl overflow-hidden bg-slate-100">
                    <img
                      src={property.images[0]}
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div>
                  <h3 className="text-base font-bold text-slate-900 line-clamp-2">
                    {property?.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {property?.locality}, {property?.city}
                    </span>
                  </p>
                  <p className="mt-3 text-xl font-black text-green-800">
                    {formatINR(property?.price, property?.listingType)}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Free in-person visit with verified owner</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-green-700 shrink-0" />
                    <span>Flexible morning or evening time slots</span>
                  </div>
                </div>
              </div>

              {/* BOOKING FORM (Supports both Logged-in & Guest Viewers) */}
              <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                      Schedule Property Viewing
                    </h1>
                    <p className="text-xs text-slate-500 mt-1">
                      Direct viewing appointment with the property owner.
                    </p>
                  </div>
                  {!session?.user && (
                    <button
                      type="button"
                      onClick={() => setAuthOpen(true)}
                      className="text-xs font-bold text-green-700 hover:underline self-start sm:self-auto"
                    >
                      Already have an account? Sign in
                    </button>
                  )}
                </div>

                {errorMsg && (
                  <div className="mb-6 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                    *{errorMsg}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Logged in indicator OR Guest input fields */}
                  {session?.user ? (
                    <div className="p-3.5 rounded-2xl bg-green-50 border border-green-200 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-green-700 text-white font-bold flex items-center justify-center text-xs">
                          {(session.user.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            {session.user.name || "Logged-in User"}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {session.user.email} &bull; Verified Account
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Your Full Name *
                        </label>
                        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus-within:bg-white focus-within:border-green-600">
                          <User className="w-4 h-4 text-slate-400" />
                          <input
                            type="text"
                            required
                            placeholder="John Doe"
                            value={guestName}
                            onChange={(e) => setGuestName(e.target.value)}
                            className="w-full bg-transparent outline-none text-xs text-slate-800"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Your Email Address *
                        </label>
                        <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus-within:bg-white focus-within:border-green-600">
                          <Mail className="w-4 h-4 text-slate-400" />
                          <input
                            type="email"
                            required
                            placeholder="john@example.com"
                            value={guestEmail}
                            onChange={(e) => setGuestEmail(e.target.value)}
                            className="w-full bg-transparent outline-none text-xs text-slate-800"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* CONTACT PHONE NUMBER */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Contact Mobile Number *
                    </label>
                    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus-within:bg-white focus-within:border-green-600">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <input
                        type="tel"
                        required
                        placeholder="e.g. 9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-transparent outline-none text-xs text-slate-800"
                      />
                    </div>
                  </div>

                  {/* VISIT DATE SELECTOR */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Select Visit Date *
                    </label>
                    <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus-within:bg-white focus-within:border-green-600">
                      <Calendar className="w-4 h-4 text-green-700 shrink-0" />
                      <input
                        type="date"
                        min={minDateString}
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                        className="w-full bg-transparent outline-none text-xs font-semibold text-slate-800 cursor-pointer"
                        required
                      />
                    </div>
                  </div>

                  {/* TIME SLOTS */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Preferred Time Slot *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {TIME_SLOTS.map((slot) => {
                        const active = timeSlot === slot.time;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            onClick={() => setTimeSlot(slot.time)}
                            className={`p-3 rounded-2xl border text-left transition flex flex-col justify-between ${
                              active
                                ? "bg-green-50 border-green-600 text-green-800 shadow-sm"
                                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            <span className="text-[11px] font-bold text-slate-500">
                              {slot.label}
                            </span>
                            <span className="text-xs font-extrabold mt-1">
                              {slot.time}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* NOTES TEXTAREA */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                      Notes / Questions for the Owner (Optional)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="e.g. Planning to visit with my family, looking for immediate move-in."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 outline-none focus:border-green-600"
                    />
                  </div>

                  {/* SUBMIT BUTTON */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs shadow-lg shadow-green-500/25 transition flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <CircleDashed className="w-4 h-4 animate-spin" />
                        <span>Booking Appointment...</span>
                      </>
                    ) : (
                      <span>Confirm Viewing Appointment</span>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* INTEGRATED LEAFLET MAP SECTION FOR LOCATION ACCESS */}
            {property && (
              <div className="mt-8">
                <PropertyMap
                  city={property.city}
                  locality={property.locality}
                  address={property.address}
                  title={property.title}
                  price={property.price}
                  formattedPrice={formatINR(property.price, property.listingType)}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Auth Modal for Unauthenticated Users */}
      <AuthModel open={authOpen} onClose={() => setAuthOpen(false)} />
      <Footer />
    </div>
  );
}

export default function BookViewingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <CircleDashed className="w-8 h-8 animate-spin text-green-600" />
        </div>
      }
    >
      <BookViewingContent />
    </Suspense>
  );
}
