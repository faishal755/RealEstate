"use client";
import React from "react";
import { CheckCircle2, Download, Printer, ShieldCheck, X } from "lucide-react";
import { formatINR } from "@/lib/formatPrice";

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: any;
}

export default function ReceiptModal({ isOpen, onClose, payment }: ReceiptModalProps) {
  if (!isOpen || !payment) return null;

  const handlePrint = () => {
    window.print();
  };

  const property = payment.property || {};
  const isSale = payment.transactionType === "sale";
  const feeLabel =
    payment.partyRole === "buyer"
      ? "Buyer Platform Fee (1%)"
      : payment.partyRole === "seller"
      ? "Seller Platform Fee (1%)"
      : payment.partyRole === "tenant"
      ? "Tenant Rental Fee (10%)"
      : "Landlord Rental Fee (10%)";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* MODAL HEADER */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-green-500/20 border border-green-400/40 flex items-center justify-center text-green-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Payment Receipt</h3>
              <p className="text-[10px] text-slate-400">Sapphire IQ Official Invoice</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* RECEIPT CONTENT (PRINTABLE AREA) */}
        <div id="printable-receipt" className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1 text-slate-800">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <span className="text-xl font-black tracking-tight text-slate-900">
                Sapphire<span className="text-green-600">IQ</span>
              </span>
              <p className="text-xs text-slate-400 mt-0.5">Real Estate Platform</p>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 text-green-700 text-xs font-bold border border-green-200">
                <CheckCircle2 className="w-3.5 h-3.5" /> Paid & Verified
              </span>
              <p className="text-[11px] text-slate-400 mt-1">
                {new Date(payment.createdAt || Date.now()).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* RECEIPT METADATA */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                Receipt Number
              </span>
              <span className="font-semibold text-slate-800 font-mono">
                {payment.receipt || "N/A"}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                Razorpay Payment ID
              </span>
              <span className="font-semibold text-slate-800 font-mono text-[11px] truncate block">
                {payment.razorpayPaymentId || "N/A"}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                Billed To
              </span>
              <span className="font-semibold text-slate-800">
                {payment.customerName || payment.user?.name || "User"}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                Customer Email
              </span>
              <span className="font-semibold text-slate-800 truncate block">
                {payment.customerEmail || payment.user?.email || "N/A"}
              </span>
            </div>
          </div>

          {/* PROPERTY & LINE ITEM */}
          <div className="border border-slate-200 rounded-2xl p-4">
            <h4 className="text-xs font-bold text-slate-900 mb-1">
              {property.title || payment.notes?.propertyTitle || "Property Deal"}
            </h4>
            <p className="text-[11px] text-slate-500 mb-3">
              {property.city ? `${property.locality || ""}, ${property.city}` : "Property deal reservation"}
            </p>

            <table className="w-full text-xs border-t border-slate-100 pt-2">
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="py-2 text-slate-500">Transaction Type</td>
                  <td className="py-2 text-right font-medium capitalize text-slate-800">
                    {payment.transactionType === "sale" ? "Property Sale / Purchase" : "Rental Agreement"}
                  </td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 text-slate-500">
                    {isSale ? "Property Price" : "Monthly Rent"}
                  </td>
                  <td className="py-2 text-right font-medium text-slate-800">
                    {formatINR(payment.propertyPrice, payment.transactionType)}
                  </td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-2 text-slate-500">Platform Charge Rate</td>
                  <td className="py-2 text-right font-medium text-slate-800">
                    {payment.feePercentage}% ({feeLabel})
                  </td>
                </tr>
                <tr>
                  <td className="py-3 font-bold text-slate-900 text-sm">Total Paid</td>
                  <td className="py-3 text-right font-bold text-green-700 text-base">
                    ₹{payment.feeAmount?.toLocaleString("en-IN")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="text-[11px] text-slate-400 text-center leading-relaxed">
            This is an electronically generated receipt for platform service brokerage charges.
            Protected by Razorpay 256-bit SSL encryption.
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200 transition"
          >
            Close
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
