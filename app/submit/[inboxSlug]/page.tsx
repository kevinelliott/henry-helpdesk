"use client"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase"
import Link from "next/link"
import { use } from "react"

export default function SubmitPage({ params }: { params: Promise<{ inboxSlug: string }> }) {
  const { inboxSlug } = use(params)
  const [inbox, setInbox] = useState<any>(null)
  const [notFound, setNotFound] = useState(false)
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" })
  const [submitting, setSubmitting] = useState(false)
  const [ticketNumber, setTicketNumber] = useState<number | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data } = await supabase.from("inboxes").select("*").eq("slug", inboxSlug).single()
      if (!data) { setNotFound(true); return }
      setInbox(data)
    }
    load()
  }, [inboxSlug])

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!inbox) return
    setSubmitting(true)
    setError("")
    try {
      const supabase = createClient()
      const { data: ticket, error: err } = await supabase
        .from("tickets")
        .insert({
          user_id: inbox.user_id,
          inbox_id: inbox.id,
          customer_name: form.name,
          customer_email: form.email,
          subject: form.subject,
          status: "open",
          priority: "normal",
        })
        .select()
        .single()

      if (err || !ticket) { setError("Failed to submit. Please try again."); return }

      await supabase.from("messages").insert({
        ticket_id: ticket.id,
        sender_type: "customer",
        sender_name: form.name,
        body: form.message,
        is_note: false,
      })

      setTicketNumber(ticket.ticket_number)
    } catch {
      setError("An error occurred. Please try again.")
    } finally {
      setSubmitting(false)
    }
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-5xl mb-4">404</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Inbox not found</h1>
          <p className="text-gray-500 text-sm">This support form doesn&apos;t exist or has been removed.</p>
        </div>
      </div>
    )
  }

  if (ticketNumber !== null) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">✓</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Ticket submitted!</h1>
            <p className="text-gray-500 text-sm mb-4">
              Your ticket <strong>#{ticketNumber}</strong> has been created. We&apos;ll get back to you at <strong>{form.email}</strong>.
            </p>
            <div className="bg-gray-50 rounded-xl p-4 text-left">
              <div className="text-xs text-gray-400 mb-1">Ticket number</div>
              <div className="text-2xl font-bold text-indigo-600">#{ticketNumber}</div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          {inbox && (
            <>
              <h1 className="text-2xl font-bold text-gray-900">{inbox.name}</h1>
              <p className="text-sm text-gray-500 mt-1">Submit a support request</p>
            </>
          )}
          {!inbox && <div className="h-8 bg-gray-200 rounded animate-pulse w-48 mx-auto" />}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          {error && <div className="bg-red-50 text-red-700 text-sm rounded-lg p-3 mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Your name</label>
                <input type="text" value={form.name} onChange={(e) => update("name", e.target.value)} required placeholder="Jane Smith" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
                <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required placeholder="jane@example.com" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
              <input type="text" value={form.subject} onChange={(e) => update("subject", e.target.value)} required placeholder="How can we help?" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea value={form.message} onChange={(e) => update("message", e.target.value)} required rows={5} placeholder="Describe your issue in detail..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
            </div>
            <button type="submit" disabled={submitting || !inbox} className="w-full bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50">
              {submitting ? "Submitting..." : "Submit request"}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Powered by <Link href="/" className="text-indigo-500 hover:underline">Henry Helpdesk</Link>
        </p>
      </div>
    </div>
  )
}
