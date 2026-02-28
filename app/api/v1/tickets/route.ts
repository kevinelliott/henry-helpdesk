import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

function getServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key"
  )
}

async function getUserFromApiKey(apiKey: string) {
  const supabase = getServiceClient()
  const { data } = await supabase.from("profiles").select("id").eq("api_key", apiKey).single()
  return data?.id || null
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization")
  const apiKey = authHeader?.replace("Bearer ", "")
  if (!apiKey) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const userId = await getUserFromApiKey(apiKey)
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const supabase = getServiceClient()
  const { data, error } = await supabase.from("tickets").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(100)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ tickets: data })
}

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization")
  const apiKey = authHeader?.replace("Bearer ", "")
  if (!apiKey) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const userId = await getUserFromApiKey(apiKey)
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const supabase = getServiceClient()

  const { data, error } = await supabase.from("tickets").insert({
    user_id: userId,
    customer_name: body.customer_name,
    customer_email: body.customer_email,
    subject: body.subject,
    status: body.status || "open",
    priority: body.priority || "normal",
  }).select().single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  if (body.message) {
    await supabase.from("messages").insert({
      ticket_id: data.id,
      sender_type: "customer",
      sender_name: body.customer_name,
      body: body.message,
      is_note: false,
    })
  }

  return NextResponse.json({ ticket: data }, { status: 201 })
}
