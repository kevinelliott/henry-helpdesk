import { NextRequest, NextResponse } from "next/server"
import { stripe } from "@/lib/stripe"
import { createClient } from "@supabase/supabase-js"

export async function POST(req: NextRequest) {
  if (!stripe) return NextResponse.json({ error: "Stripe not configured" }, { status: 503 })

  const body = await req.text()
  const sig = req.headers.get("stripe-signature")
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  let event: any
  try {
    if (webhookSecret && sig) {
      event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
    } else {
      event = JSON.parse(body)
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 })
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key"
  )

  if (event.type === "checkout.session.completed") {
    const session = event.data.object
    const userId = session.metadata?.userId
    const plan = session.metadata?.plan
    if (userId && plan) {
      await supabase.from("profiles").update({
        plan,
        stripe_customer_id: session.customer,
      }).eq("id", userId)
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object
    await supabase.from("profiles").update({ plan: "free" }).eq("stripe_customer_id", sub.customer)
  }

  return NextResponse.json({ received: true })
}
