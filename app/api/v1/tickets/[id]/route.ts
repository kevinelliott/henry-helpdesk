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

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const authHeader = req.headers.get("authorization")
  const apiKey = authHeader?.replace("Bearer ", "")
  if (!apiKey) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const userId = await getUserFromApiKey(apiKey)
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const supabase = getServiceClient()

  const updates: Record<string, string> = {}
  if (body.status) updates.status = body.status
  if (body.priority) updates.priority = body.priority
  if (body.status === "resolved") updates.resolved_at = new Date().toISOString()

  const { data, error } = await supabase
    .from("tickets")
    .update(updates)
    .eq("id", id)
    .eq("user_id", userId)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ticket: data })
}
