import { auth } from "@/auth";
import connectDb from "@/lib/db";
import Payment from "@/models/payment.model";
import Property from "@/models/property.model";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

// GET /api/payments - Fetch user's payments or check status for a property
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in to view payments." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const propertyId = searchParams.get("propertyId");
    const role = searchParams.get("role"); // optional: buyer, seller, tenant, landlord
    const type = searchParams.get("type"); // "my" or "received"

    await connectDb();

    // Case 1: Check payment status for a specific property
    if (propertyId) {
      const query: any = {
        property: propertyId,
        status: "completed",
      };

      if (role) {
        query.partyRole = role;
      }

      // Check payments made by current user for this property
      const myPayments = await Payment.find({
        ...query,
        user: session.user.id,
      }).sort({ createdAt: -1 });

      // Check if user is owner of the property
      const property = await Property.findById(propertyId);
      const isOwner =
        property?.owner?.toString() === session.user.id ||
        (session.user as any)?.role === "admin";

      let allPropertyPayments: any[] = [];
      if (isOwner) {
        allPropertyPayments = await Payment.find(query)
          .populate({ path: "user", select: "name email mobileNumber", model: User })
          .sort({ createdAt: -1 });
      }

      return NextResponse.json(
        {
          myPayments,
          hasPaid: myPayments.length > 0,
          propertyPayments: isOwner ? allPropertyPayments : [],
        },
        { status: 200 }
      );
    }

    // Case 2: Fetch received payments (for properties owned by this user)
    if (type === "received") {
      const myOwnedProps = await Property.find({ owner: session.user.id }).select("_id");
      const propIds = myOwnedProps.map((p) => p._id);

      const receivedPayments = await Payment.find({
        property: { $in: propIds },
        status: "completed",
        user: { $ne: session.user.id },
      })
        .populate({ path: "user", select: "name email mobileNumber", model: User })
        .populate({
          path: "property",
          select: "title city price listingType images",
          model: Property,
        })
        .sort({ createdAt: -1 });

      return NextResponse.json({ payments: receivedPayments }, { status: 200 });
    }

    // Case 3: Fetch all payments made by current user
    const myPayments = await Payment.find({
      user: session.user.id,
    })
      .populate({
        path: "property",
        select: "title city price listingType images address",
        model: Property,
      })
      .sort({ createdAt: -1 });

    return NextResponse.json({ payments: myPayments }, { status: 200 });
  } catch (error: any) {
    console.error("Error fetching payments:", error);
    return NextResponse.json(
      { message: `Error fetching payments: ${error.message || error}` },
      { status: 500 }
    );
  }
}
