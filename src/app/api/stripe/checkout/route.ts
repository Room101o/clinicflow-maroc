import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifie" }, { status: 401 });

  const { data: userRow } = await createAdminClient()
    .from("users")
    .select("cabinet_id")
    .eq("id", user.id)
    .single();

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "subscription",
    line_items: [{ price: process.env.STRIPE_PRICE_PRO_ID!, quantity: 1 }],
    success_url: process.env.NEXT_PUBLIC_APP_URL+"/settings?success=1",
    cancel_url: process.env.NEXT_PUBLIC_APP_URL+"/settings?canceled=1",
    metadata: { cabinet_id: userRow?.cabinet_id ?? "" },
    customer_email: user.email,
  });

  return NextResponse.json({ url: session.url });
}
