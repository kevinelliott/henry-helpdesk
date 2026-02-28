export const dynamic = "force-dynamic"

import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import Link from "next/link"

async function getStats() {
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

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const [open, resolved] = await Promise.all([
      supabase.from("tickets").select("id", { count: "exact" }).eq("user_id", user.id).in("status", ["open", "pending"]),
      supabase.from("tickets").select("id", { count: "exact" }).eq("user_id", user.id).eq("status", "resolved").gte("resolved_at", today.toISOString()),
    ])

    return {
      open: open.count ?? 0,
      resolvedToday: resolved.count ?? 0,
      avgResponse: "< 2h",
    }
  } catch {
    return { open: 0, resolvedToday: 0, avgResponse: "—" }
  }
}

export default async function DashboardPage() {
  const stats = await getStats()

  const statCards = [
    { label: "Open Tickets", value: stats?.open ?? 0, color: "text-red-600", bg: "bg-red-50" },
    { label: "Resolved Today", value: stats?.resolvedToday ?? 0, color: "text-green-600", bg: "bg-green-50" },
    { label: "Avg Response Time", value: stats?.avgResponse ?? "—", color: "text-indigo-600", bg: "bg-indigo-50" },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Your support overview</p>
        </div>
        <Link
          href="/dashboard/tickets/new"
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          + New Ticket
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-8">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <div className={`text-3xl font-bold ${card.color} mb-1`}>{card.value}</div>
            <div className="text-sm text-gray-500">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
        <h2 className="font-semibold text-gray-900 mb-4">Quick actions</h2>
        <div className="grid grid-cols-2 gap-3">
          <Link href="/dashboard/tickets" className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
            <span className="text-xl">🎫</span>
            <div>
              <div className="text-sm font-medium text-gray-900">View tickets</div>
              <div className="text-xs text-gray-500">See all open tickets</div>
            </div>
          </Link>
          <Link href="/dashboard/inboxes" className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
            <span className="text-xl">📬</span>
            <div>
              <div className="text-sm font-medium text-gray-900">Manage inboxes</div>
              <div className="text-xs text-gray-500">Configure email inboxes</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
