"use client"
import { useState } from "react"
import { createClient } from "@/lib/supabase"

interface Inbox {
  id: string
  name: string
  email_address: string
  slug: string
  signature: string | null
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
}

export default function InboxesClient({ inboxes: initial, userId }: { inboxes: Inbox[]; userId: string }) {
  const [inboxes, setInboxes] = useState(initial)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: "", email_address: "", slug: "", signature: "" })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const supabase = createClient()

  function update(field: string, value: string) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "name" ? { slug: slugify(value) } : {}),
    }))
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError("")
    try {
      const { data, error: err } = await supabase
        .from("inboxes")
        .insert({ ...form, user_id: userId })
        .select()
        .single()
      if (err) { setError(err.message); return }
      setInboxes((prev) => [...prev, data])
      setForm({ name: "", email_address: "", slug: "", signature: "" })
      setShowForm(false)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this inbox?")) return
    await supabase.from("inboxes").delete().eq("id", id)
    setInboxes((prev) => prev.filter((i) => i.id !== id))
  }

  const origin = typeof window !== "undefined" ? window.location.origin : ""

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inboxes</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your email inboxes and submission forms</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          + New Inbox
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Create inbox</h2>
          {error && <div className="bg-red-50 text-red-700 text-sm rounded-lg p-3 mb-4">{error}</div>}
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Inbox name</label>
                <input type="text" value={form.name} onChange={(e) => update("name", e.target.value)} required placeholder="Support" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Email address</label>
                <input type="email" value={form.email_address} onChange={(e) => update("email_address", e.target.value)} required placeholder="support@company.com" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Slug (URL)</label>
              <input type="text" value={form.slug} onChange={(e) => update("slug", e.target.value)} required placeholder="support" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              {form.slug && <p className="text-xs text-gray-400 mt-1">Public URL: {origin}/submit/{form.slug}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Email signature (optional)</label>
              <textarea value={form.signature} onChange={(e) => update("signature", e.target.value)} rows={2} placeholder="Thanks,&#10;The Support Team" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={saving} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
                {saving ? "Creating..." : "Create inbox"}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="border border-gray-200 px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {inboxes.length === 0 && !showForm && (
          <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
            <div className="text-4xl mb-3">📬</div>
            <p className="text-gray-500 text-sm">No inboxes yet. Create your first inbox to get started.</p>
          </div>
        )}
        {inboxes.map((inbox) => (
          <div key={inbox.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex items-center justify-between">
            <div>
              <div className="font-medium text-gray-900">{inbox.name}</div>
              <div className="text-sm text-gray-500">{inbox.email_address}</div>
              <div className="text-xs text-indigo-600 mt-1">
                {origin}/submit/{inbox.slug}
              </div>
            </div>
            <button onClick={() => handleDelete(inbox.id)} className="text-xs text-red-500 hover:text-red-700 transition-colors">
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
