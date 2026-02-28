export const dynamic = "force-dynamic"

import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import InboxesClient from "./InboxesClient"

async function getInboxes() {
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
    if (!user) return { inboxes: [], userId: "" }
    const { data } = await supabase.from("inboxes").select("*").eq("user_id", user.id).order("created_at", { ascending: true })
    return { inboxes: data || [], userId: user.id }
  } catch {
    return { inboxes: [], userId: "" }
  }
}

export default async function InboxesPage() {
  const { inboxes, userId } = await getInboxes()
  return <InboxesClient inboxes={inboxes} userId={userId} />
}
