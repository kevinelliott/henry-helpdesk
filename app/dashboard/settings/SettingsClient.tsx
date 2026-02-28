"use client"
import { useState } from "react"
import { createClient } from "@/lib/supabase"

interface Profile {
  id: string
  email: string | null
  full_name: string | null
  plan: string
  api_key: string
}

export default function SettingsClient({ user, profile }: { user: any; profile: Profile | null }) {
  const [name, setName] = useState(profile?.full_name || "")
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const supabase = createClient()

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await supabase.from("profiles").update({ full_name: name }).eq("id", user?.id)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } finally {
      setSaving(false)
    }
  }

  async function handleCheckout(plan: string) {
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    })
    const { url } = await res.json()
    if (url) window.location.href = url
  }

  async function handlePortal() {
    const res = await fetch("/api/stripe/portal", { method: "POST" })
    const { url } = await res.json()
    if (url) window.location.href = url
  }

  const planName = profile?.plan || "free"

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      {/* Profile */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Profile</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={user?.email || ""}
              disabled
              className="w-full border border-gray-100 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-500"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {saved ? "Saved!" : saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>

      {/* API Key */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-2">API Key</h2>
        <p className="text-sm text-gray-500 mb-3">Use this key to authenticate API requests.</p>
        <div className="bg-gray-50 rounded-lg px-3 py-2 font-mono text-sm text-gray-700 break-all">
          {profile?.api_key || "Loading..."}
        </div>
      </div>

      {/* Billing */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-2">Billing</h2>
        <div className="flex items-center gap-2 mb-4">
          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 capitalize">{planName} plan</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { name: "Free", price: "$0/mo", plan: "free", inboxes: "1 inbox" },
            { name: "Pro", price: "$9/mo", plan: "pro", inboxes: "3 inboxes" },
            { name: "Growth", price: "$29/mo", plan: "growth", inboxes: "Unlimited" },
          ].map((p) => (
            <div key={p.plan} className={`rounded-xl border p-4 text-center ${planName === p.plan ? "border-indigo-500 bg-indigo-50" : "border-gray-100"}`}>
              <div className="font-semibold text-gray-900 text-sm">{p.name}</div>
              <div className="text-lg font-bold text-gray-900 my-1">{p.price}</div>
              <div className="text-xs text-gray-500 mb-3">{p.inboxes}</div>
              {planName === p.plan ? (
                <span className="text-xs text-indigo-600 font-medium">Current plan</span>
              ) : (
                <button
                  onClick={() => p.plan === "free" ? handlePortal() : handleCheckout(p.plan)}
                  className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors w-full"
                >
                  {planName !== "free" && p.plan !== "free" ? "Switch" : p.plan === "free" ? "Downgrade" : "Upgrade"}
                </button>
              )}
            </div>
          ))}
        </div>
        {planName !== "free" && (
          <button onClick={handlePortal} className="mt-4 text-sm text-gray-500 hover:text-gray-700 underline">
            Manage subscription
          </button>
        )}
      </div>
    </div>
  )
}
