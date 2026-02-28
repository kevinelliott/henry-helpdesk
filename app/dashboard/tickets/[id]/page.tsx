export const dynamic = "force-dynamic"

import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { notFound } from "next/navigation"
import TicketDetailClient from "./TicketDetailClient"

async function getTicketData(id: string) {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key",
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          },
        },
      }
    )

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const [ticketRes, messagesRes] = await Promise.all([
      supabase.from("tickets").select("*").eq("id", id).eq("user_id", user.id).single(),
      supabase.from("messages").select("*").eq("ticket_id", id).order("created_at", { ascending: true }),
    ])

    if (!ticketRes.data) return null
    return { ticket: ticketRes.data, messages: messagesRes.data || [], userId: user.id }
  } catch {
    return null
  }
}

export default async function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await getTicketData(id)
  if (!data) notFound()
  return <TicketDetailClient {...data} />
}
