import Razorpay from "razorpay";
import crypto from "crypto";

export function getRazorpayInstance(): Razorpay {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  if (!key_id || !key_secret) {
    throw new Error(
      "Razorpay API keys (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are missing in environment variables."
    );
  }

  return new Razorpay({
    key_id,
    key_secret,
  });
}

export function calculatePlatformFee(
  price: number,
  listingType: "sale" | "rent"
): { feePercentage: number; feeAmount: number } {
  const safePrice = Math.max(0, Number(price) || 0);

  if (listingType === "rent") {
    const feePercentage = 5;
    const feeAmount = Math.max(1, Math.round(safePrice * 0.5));
    return { feePercentage, feeAmount };
  } else {
    const feePercentage = 0.5;
    const feeAmount = Math.max(1, Math.round(safePrice * 0.05));
    return { feePercentage, feeAmount };
  }
}

export function verifyRazorpaySignature({
  orderId,
  paymentId,
  signature,
}: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw new Error("RAZORPAY_KEY_SECRET is not configured.");
  }

  const payload = `${orderId}|${paymentId}`;
  const generatedSignature = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(generatedSignature, "utf-8"),
      Buffer.from(signature, "utf-8")
    );
  } catch {
    return false;
  }
}
