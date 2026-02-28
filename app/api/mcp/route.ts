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

const TOOLS = [
  {
    name: "list_tickets",
    description: "List tickets for the authenticated user",
    inputSchema: { type: "object", properties: { status: { type: "string" }, limit: { type: "number" } } },
  },
  {
    name: "get_ticket",
    description: "Get a ticket and its messages by ID",
    inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
  },
  {
    name: "reply_ticket",
    description: "Send a reply to a ticket",
    inputSchema: {
      type: "object",
      properties: { ticket_id: { type: "string" }, message: { type: "string" }, is_note: { type: "boolean" } },
      required: ["ticket_id", "message"],
    },
  },
  {
    name: "close_ticket",
    description: "Close or resolve a ticket",
    inputSchema: { type: "object", properties: { id: { type: "string" }, status: { type: "string" } }, required: ["id"] },
  },
]

export async function GET(req: NextRequest) {
  return NextResponse.json({
    name: "henry-helpdesk",
    version: "1.0.0",
    description: "Henry Helpdesk MCP server — manage support tickets",
    tools: TOOLS,
  })
}

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization")
  const apiKey = authHeader?.replace("Bearer ", "")
  if (!apiKey) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const userId = await getUserFromApiKey(apiKey)
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { tool, input } = body
  const supabase = getServiceClient()

  if (tool === "list_tickets") {
    let query = supabase.from("tickets").select("*").eq("user_id", userId).order("created_at", { ascending: false })
    if (input?.status) query = query.eq("status", input.status)
    const { data } = await query.limit(input?.limit || 20)
    return NextResponse.json({ result: data })
  }

  if (tool === "get_ticket") {
    const [ticket, messages] = await Promise.all([
      supabase.from("tickets").select("*").eq("id", input.id).eq("user_id", userId).single(),
      supabase.from("messages").select("*").eq("ticket_id", input.id).order("created_at", { ascending: true }),
    ])
    return NextResponse.json({ result: { ticket: ticket.data, messages: messages.data } })
  }

  if (tool === "reply_ticket") {
    const { data } = await supabase.from("messages").insert({
      ticket_id: input.ticket_id,
      sender_type: "agent",
      sender_name: "AI Agent",
      body: input.message,
      is_note: input.is_note || false,
    }).select().single()
    return NextResponse.json({ result: data })
  }

  if (tool === "close_ticket") {
    const status = input.status || "resolved"
    const { data } = await supabase.from("tickets").update({
      status,
      ...(status === "resolved" ? { resolved_at: new Date().toISOString() } : {}),
    }).eq("id", input.id).eq("user_id", userId).select().single()
    return NextResponse.json({ result: data })
  }

  return NextResponse.json({ error: "Unknown tool" }, { status: 400 })
}
