import { auth } from "@/auth";
import connectDb from "@/lib/db";
import Property from "@/models/property.model";
import User from "@/models/user.model";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    await connectDb();

    const { searchParams } = new URL(req.url);

    const query: any = {};

    const escapeRegex = (val: string) =>
      val.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const city = searchParams.get("city");
    if (city && city.trim()) {
      query.city = { $regex: new RegExp(escapeRegex(city.trim()), "i") };
    }

    const locality = searchParams.get("locality");
    if (locality && locality.trim()) {
      query.locality = { $regex: new RegExp(escapeRegex(locality.trim()), "i") };
    }

    const propertyType = searchParams.get("propertyType");
    if (propertyType && propertyType.trim()) {
      query.propertyType = propertyType.trim();
    }

    const listingType = searchParams.get("listingType");
    if (listingType && listingType.trim()) {
      query.listingType = listingType.trim();
    }

    const bhk = searchParams.get("bhk");
    if (bhk) {
      const bhkNum = parseInt(bhk);
      if (!isNaN(bhkNum)) {
        if (bhkNum >= 4) {
          query.bhk = { $gte: 4 };
        } else {
          query.bhk = bhkNum;
        }
      }
    }

    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice && !isNaN(Number(minPrice))) {
        query.price.$gte = Number(minPrice);
      }
      if (maxPrice && !isNaN(Number(maxPrice))) {
        query.price.$lte = Number(maxPrice);
      }
    }

    const furnishing = searchParams.get("furnishing");
    if (furnishing) {
      query.furnishing = furnishing;
    }

    const possessionStatus = searchParams.get("possessionStatus");
    if (possessionStatus) {
      query.possessionStatus = possessionStatus;
    }

    const ownerId = searchParams.get("owner");
    if (ownerId) {
      query.owner = ownerId;
    }

    const search = searchParams.get("search");
    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      query.$or = [
        { title: regex },
        { description: regex },
        { city: regex },
        { locality: regex },
        { address: regex },
      ];
    }

    const isFresh =
      searchParams.get("fresh") === "true" ||
      searchParams.get("freshThisWeek") === "true";
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    if (isFresh) {
      query.createdAt = { $gte: sevenDaysAgo };
    }

    const sort = searchParams.get("sort") || "newest";
    let sortOption: any = { createdAt: -1 };
    if (sort === "price_asc") {
      sortOption = { price: 1 };
    } else if (sort === "price_desc") {
      sortOption = { price: -1 };
    }

    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.max(
      1,
      Math.min(50, parseInt(searchParams.get("limit") || "12", 10) || 12)
    );
    const skip = (page - 1) * limit;

    const [properties, total, freshCount] = await Promise.all([
      Property.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .populate({ path: "owner", select: "name email mobileNumber", model: User })
        .lean(),
      Property.countDocuments(query),
      Property.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    ]);

    return NextResponse.json({
      properties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      freshCount,
    });
  } catch (error: any) {
    return NextResponse.json(
      { message: `Error fetching properties: ${error.message || error}` },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in to post a property." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const {
      title,
      description,
      propertyType,
      listingType,
      bhk,
      bathrooms,
      price,
      areaSqFt,
      city,
      locality,
      address,
      possessionStatus,
      furnishing,
      amenities,
      images,
      isFeatured,
    } = body;

    if (
      !title ||
      !description ||
      !propertyType ||
      !listingType ||
      bhk === undefined ||
      !price ||
      !areaSqFt ||
      !city ||
      !locality ||
      !address
    ) {
      return NextResponse.json(
        { message: "Please fill in all required property details." },
        { status: 400 }
      );
    }

    const propertyImages = Array.isArray(images) ? images : [];
    if (propertyImages.length > 4) {
      return NextResponse.json(
        { message: "A property cannot have more than 4 images." },
        { status: 400 }
      );
    }

    await connectDb();

    const newProperty = await Property.create({
      title: title.trim(),
      description: description.trim(),
      propertyType,
      listingType,
      bhk: Number(bhk),
      bathrooms: Number(bathrooms || 1),
      price: Number(price),
      areaSqFt: Number(areaSqFt),
      city: city.trim(),
      locality: locality.trim(),
      address: address.trim(),
      possessionStatus: possessionStatus || "ready",
      furnishing: furnishing || "semi",
      amenities: Array.isArray(amenities) ? amenities : [],
      images: propertyImages,
      owner: session.user.id,
      isFeatured: Boolean(isFeatured),
    });

    return NextResponse.json(
      { message: "Property listed successfully!", property: newProperty },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { message: `Failed to create property: ${error.message || error}` },
      { status: 500 }
    );
  }
}
