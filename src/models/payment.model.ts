import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type PartyRole = "buyer" | "seller" | "tenant" | "landlord";
export type TransactionType = "sale" | "rent";
export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";

export interface IPayment extends Document {
  user: Types.ObjectId;
  property: Types.ObjectId;
  partyRole: PartyRole;
  transactionType: TransactionType;
  propertyPrice: number;
  feePercentage: number;
  feeAmount: number;
  currency: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  status: PaymentStatus;
  receipt: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  notes?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema: Schema<IPayment> = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    property: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: true,
      index: true,
    },
    partyRole: {
      type: String,
      enum: ["buyer", "seller", "tenant", "landlord"],
      required: true,
    },
    transactionType: {
      type: String,
      enum: ["sale", "rent"],
      required: true,
    },
    propertyPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    feePercentage: {
      type: Number,
      required: true, // 1 for sale, 10 for rent
    },
    feeAmount: {
      type: Number,
      required: true, // In INR (e.g. 50000 for 1% of 50 Lakh)
      min: 1,
    },
    currency: {
      type: String,
      default: "INR",
    },
    razorpayOrderId: {
      type: String,
      required: true,
      unique: true,
    },
    razorpayPaymentId: {
      type: String,
      sparse: true,
    },
    razorpaySignature: {
      type: String,
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending",
      index: true,
    },
    receipt: {
      type: String,
      required: true,
    },
    customerName: {
      type: String,
      trim: true,
    },
    customerEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    customerPhone: {
      type: String,
      trim: true,
    },
    notes: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

PaymentSchema.index({ property: 1, partyRole: 1, status: 1 });
PaymentSchema.index({ user: 1, createdAt: -1 });

const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);

export default Payment;
