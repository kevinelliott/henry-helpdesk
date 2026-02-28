import { NextRequest, NextResponse } from "next/server"
import { stripe } from "@/lib/stripe"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

const PLANS: Record<string, string> = {
  pro: process.env.STRIPE_PRO_PRICE_ID || "price_pro",
  growth: process.env.STRIPE_GROWTH_PRICE_ID || "price_growth",
}

export async function POST(req: NextRequest) {
  if (!stripe) return NextResponse.json({ error: "Stripe not configured" }, { status: 503 })

  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key",
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { plan } = await req.json()
  const priceId = PLANS[plan]
  if (!priceId) return NextResponse.json({ error: "Invalid plan" }, { status: 400 })

  const origin = req.headers.get("origin") || "http://localhost:3000"

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${origin}/dashboard/settings?success=1`,
    cancel_url: `${origin}/dashboard/settings`,
    metadata: { userId: user.id, plan },
    customer_email: user.email,
  })

  return NextResponse.json({ url: session.url })
}
