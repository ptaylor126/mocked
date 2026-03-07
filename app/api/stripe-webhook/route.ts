import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { clerkClient } from "@clerk/nextjs/server";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  // If webhook secret is configured, verify signature
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;
  try {
    if (webhookSecret && sig) {
      event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
    } else {
      // In dev/test without webhook secret, parse directly
      event = JSON.parse(body) as Stripe.Event;
    }
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const email = session.customer_email || session.customer_details?.email;

    if (email) {
      try {
        const client = await clerkClient();
        // Look up Clerk user by email
        const users = await client.users.getUserList({
          emailAddress: [email],
        });

        if (users.data.length > 0) {
          // User exists — mark as paid
          await client.users.updateUserMetadata(users.data[0].id, {
            publicMetadata: { paid: true },
          });
          console.log(`Marked user ${email} as paid`);
        } else {
          // User hasn't signed up yet — store paid email
          // We'll check on sign-up via a separate mechanism
          // For now, log it — the sign-up flow will re-check Stripe
          console.log(
            `No Clerk user found for ${email}. Will be checked on sign-up.`
          );
        }
      } catch (err) {
        console.error("Error updating Clerk user:", err);
      }
    }
  }

  return NextResponse.json({ received: true });
}
