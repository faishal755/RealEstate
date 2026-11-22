"use client";
import React, { useState } from "react";
import dynamic from "next/dynamic";
import Nav from "@/components.tsx/Nav";
import Footer from "@/components.tsx/Footer";
import {
  Building2,
  CheckCircle2,
  CircleDashed,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

// Dynamically import Leaflet PropertyMap for headquarters location map
const PropertyMap = dynamic(() => import("@/components.tsx/PropertyMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[320px] bg-slate-100 rounded-3xl animate-pulse flex flex-col items-center justify-center text-slate-400 text-xs font-semibold gap-2 border border-slate-200">
      <CircleDashed className="w-6 h-6 animate-spin text-green-600" />
      <span>Loading head office map...</span>
    </div>
  ),
});

const FAQS = [
  {
    q: "Can I book a viewing without creating an account?",
    a: "Yes! You can book in-person visits either as a registered member or directly as a guest by entering your contact details on the property's viewing card.",
  },
  {
    q: "How does in-person viewing confirmation work?",
    a: "Once you submit a request with your preferred date and time slot (Morning or Afternoon), the property owner receives an inquiry notification to confirm or reschedule within 24 hours.",
  },
  {
    q: "Is it free to list my residential or commercial property?",
    a: "Yes, verified users can list up to 4 high-resolution photos, set their pricing, and receive direct buyer inquiries at no cost.",
  },
  {
    q: "How do I manage or cancel an appointment I scheduled?",
    a: "Logged-in users can manage all visits in their User Dashboard. If you booked as a guest, you can also contact the owner directly via their verified email or phone.",
  },
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("General Inquiry");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    // Simulate instantaneous contact dispatch
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 800);
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col">
      <Nav />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 w-full pt-28 pb-20">
        {/* HEADER */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-green-100 border border-green-200 text-green-800 text-xs font-semibold mb-4">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Support &amp; Inquiries</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            We’d Love to Hear From You
          </h1>
          <p className="mt-3 text-xs sm:text-sm text-slate-500 leading-relaxed">
            Have questions about booking a property tour, listing your home, or using our AI Property Hub? Our team is here to assist you.
          </p>
        </div>

        {/* TWO-COLUMN GRID: CONTACT INFO & CONTACT FORM */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          {/* LEFT 5 COLUMNS: DIRECT CONTACT DETAILS */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-slate-900">Contact Information</h2>

              <div className="space-y-4">
                <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-green-100 text-green-700 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase font-bold text-slate-400">
                      Direct Support Line
                    </p>
                    <a
                      href="tel:+918103390086"
                      className="text-sm font-bold text-slate-900 hover:text-green-700 transition"
                    >
                      +91 81033 90086
                    </a>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Mon - Sat: 9:00 AM – 7:00 PM IST
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-green-100 text-green-700 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase font-bold text-slate-400">
                      Email Inquiries
                    </p>
                    <a
                      href="mailto:faishalsheikh0@gmail.com"
                      className="text-xs font-bold text-slate-900 hover:text-green-700 transition block"
                    >
                      faishalsheikh0@gmail.com
                    </a>
                    <a
                      href="mailto:support@realstate.com"
                      className="text-xs text-slate-500 hover:text-green-700 transition block mt-0.5"
                    >
                      support@realstate.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="w-10 h-10 rounded-xl bg-green-100 text-green-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase font-bold text-slate-400">
                      Headquarters
                    </p>
                    <p className="text-xs font-bold text-slate-900">
                      Sapphire IQ RealEstate Technologies
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Connaught Place / Dwarka, New Delhi, India 110001
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-green-50 border border-green-200 text-green-900 text-xs flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-green-700 shrink-0" />
                <span>
                  All inquiries are protected with 24-hour turnaround and zero spam guarantee.
                </span>
              </div>
            </div>

            {/* HEADQUARTERS MAP PREVIEW */}
            <PropertyMap
              city="New Delhi"
              locality="Connaught Place"
              address="Sapphire IQ RealEstate HQ, New Delhi"
              title="Sapphire IQ Head Office"
              formattedPrice="HQ Office"
            />
          </div>

          {/* RIGHT 7 COLUMNS: CONTACT FORM */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
            <h2 className="text-xl font-extrabold text-slate-900 mb-2">
              Send Us a Message
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Fill out the form below and our real estate support specialist will reach out shortly.
            </p>

            {submitted ? (
              <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  Message Sent Successfully!
                </h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Thank you, <b>{name}</b>. We have received your message regarding <b>{subject}</b>. Our customer support team will contact you at <b>{email}</b> within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName("");
                    setEmail("");
                    setPhone("");
                    setMessage("");
                  }}
                  className="mt-4 px-6 py-2.5 rounded-xl bg-green-700 hover:bg-green-600 text-white font-bold text-xs transition"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rahul Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 outline-none focus:border-green-600 focus:bg-white transition"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. rahul@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 outline-none focus:border-green-600 focus:bg-white transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. +91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 outline-none focus:border-green-600 focus:bg-white transition"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Topic / Category *
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 outline-none focus:border-green-600 focus:bg-white transition"
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Booking & Viewing Question">
                        Booking &amp; Viewing Question
                      </option>
                      <option value="Listing a Property">Listing a Property</option>
                      <option value="AI Property Hub Feedback">
                        AI Property Hub Feedback
                      </option>
                      <option value="Technical Support">Technical Support</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Your Message *
                  </label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Describe how we can help you with your property search or viewing..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 outline-none focus:border-green-600 focus:bg-white transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-2xl bg-green-700 hover:bg-green-600 text-white font-bold text-xs shadow-md shadow-green-700/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <CircleDashed className="w-4 h-4 animate-spin" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <section className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <HelpCircle className="w-5 h-5 text-green-700" />
            <h2 className="text-xl font-bold text-slate-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2"
              >
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                  {faq.q}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
