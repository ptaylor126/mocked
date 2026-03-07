import { NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { stripe } from "@/lib/stripe";

// Called after sign-up to check if user already paid via Stripe
export async function POST() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const client = await clerkClient();
    const user = await client.users.getUser(userId);

    // Already marked as paid
    if (user.publicMetadata?.paid === true) {
      return NextResponse.json({ paid: true });
    }

    // Check Stripe for completed payments matching user's email
    const email = user.emailAddresses[0]?.emailAddress;
    if (!email) {
      return NextResponse.json({ paid: false });
    }

    const sessions = await stripe.checkout.sessions.list({
      customer_details: { email },
      status: "complete",
      limit: 1,
    });

    if (sessions.data.length > 0) {
      // Found a completed payment — mark as paid
      await client.users.updateUserMetadata(userId, {
        publicMetadata: { paid: true },
      });
      return NextResponse.json({ paid: true });
    }

    return NextResponse.json({ paid: false });
  } catch (err) {
    console.error("Check payment error:", err);
    return NextResponse.json(
      { error: "Failed to check payment" },
      { status: 500 }
    );
  }
}
