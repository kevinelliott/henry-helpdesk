import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const email = req.nextUrl.searchParams.get("email")

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key"
  )

  const query = supabase.from("tickets").select("ticket_number, subject, status, priority, created_at, resolved_at").eq("id", id)
  if (email) query.eq("customer_email", email)

  const { data, error } = await query.single()
  if (error || !data) return NextResponse.json({ error: "Ticket not found" }, { status: 404 })

  return NextResponse.json({
    ticket_number: data.ticket_number,
    subject: data.subject,
    status: data.status,
    priority: data.priority,
    created_at: data.created_at,
    resolved_at: data.resolved_at,
  })
}
