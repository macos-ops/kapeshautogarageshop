
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const fullName = String(body.fullName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const email = String(body.email ?? "").trim();
    const registration = String(body.registration ?? "").trim();
    const make = String(body.make ?? "").trim();
    const model = String(body.model ?? "").trim();
    const serviceRequested = String(body.serviceRequested ?? "").trim();
    const problemDescription = String(body.problemDescription ?? "").trim();
    const preferredDate = String(body.preferredDate ?? "").trim();

    // Validate required fields.
    if (!fullName || !phone || !registration || !serviceRequested) {
      return NextResponse.json(
        {
          success: false,
          message: "Please fill in all required fields.",
        },
        { status: 400 }
      );
    }

    // Validate field lengths.
    if (
      fullName.length > 100 ||
      phone.length > 30 ||
      email.length > 254 ||
      registration.length > 30 ||
      make.length > 80 ||
      model.length > 80 ||
      serviceRequested.length > 100 ||
      problemDescription.length > 2000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "One or more fields are too long.",
        },
        { status: 400 }
      );
    }

    // Validate email if provided.
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    // Validate the date format and actual calendar date.
    // Expected format: YYYY-MM-DD.
    if (preferredDate) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
        return NextResponse.json(
          {
            success: false,
            message: "Please enter the date in YYYY-MM-DD format.",
          },
          { status: 400 }
        );
      }

      const [year, month, day] = preferredDate.split("-").map(Number);

      const parsedDate = new Date(Date.UTC(year, month - 1, day));

      const isValidDate =
        parsedDate.getUTCFullYear() === year &&
        parsedDate.getUTCMonth() === month - 1 &&
        parsedDate.getUTCDate() === day;

      if (!isValidDate) {
        return NextResponse.json(
          {
            success: false,
            message: "The preferred date is invalid.",
          },
          { status: 400 }
        );
      }
    }

    // Read Supabase credentials from server-side environment variables.
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !secretKey) {
      console.error("Booking API environment variables are missing.");

      return NextResponse.json(
        {
          success: false,
          message: "Booking service is not configured.",
        },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, secretKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Save customer details.
    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .insert({
        full_name: fullName,
        phone,
        email: email || null,
      })
      .select("id")
      .single();

    if (customerError || !customer) {
      console.error(
        "Customer creation failed:",
        customerError?.message
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Could not save customer details. Please try again.",
        },
        { status: 500 }
      );
    }

    // Save vehicle details.
    const { data: vehicle, error: vehicleError } = await supabase
      .from("vehicles")
      .insert({
        customer_id: customer.id,
        registration: registration.toUpperCase(),
        make: make || null,
        model: model || null,
      })
      .select("id")
      .single();

    if (vehicleError || !vehicle) {
      console.error(
        "Vehicle creation failed:",
        vehicleError?.message
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Customer details were saved, but vehicle details could not be saved. Please contact the garage.",
        },
        { status: 500 }
      );
    }

    // Save the booking request.
    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .insert({
        customer_id: customer.id,
        vehicle_id: vehicle.id,
        service_requested: serviceRequested,
        problem_description: problemDescription || null,
        preferred_date: preferredDate || null,
        status: "pending",
      })
      .select("id")
      .single();

    if (bookingError || !booking) {
      console.error(
        "Booking creation failed:",
        bookingError?.message
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Your details were saved, but the booking could not be completed. Please contact the garage.",
        },
        { status: 500 }
      );
    }

    // Return successful booking response.
    return NextResponse.json(
      {
        success: true,
        message:
          "Your booking request has been submitted successfully!",
        bookingId: booking.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Booking request failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}
