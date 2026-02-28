"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase"
import Link from "next/link"

const statusColors: Record<string, string> = {
  open: "bg-blue-100 text-blue-700",
  pending: "bg-yellow-100 text-yellow-700",
  resolved: "bg-green-100 text-green-700",
  closed: "bg-gray-100 text-gray-600",
}

const priorityColors: Record<string, string> = {
  urgent: "bg-red-100 text-red-700",
  high: "bg-orange-100 text-orange-700",
  normal: "bg-gray-100 text-gray-600",
  low: "bg-gray-50 text-gray-400",
}

interface Message {
  id: string
  sender_type: string
  sender_name: string
  body: string
  is_note: boolean
  created_at: string
}

interface Ticket {
  id: string
  ticket_number: number
  subject: string
  customer_name: string
  customer_email: string
  status: string
  priority: string
  created_at: string
}

export default function TicketDetailClient({
  ticket: initialTicket,
  messages: initialMessages,
  userId,
}: {
  ticket: Ticket
  messages: Message[]
  userId: string
}) {
  const router = useRouter()
  const [ticket, setTicket] = useState(initialTicket)
  const [messages, setMessages] = useState(initialMessages)
  const [reply, setReply] = useState("")
  const [isNote, setIsNote] = useState(false)
  const [sending, setSending] = useState(false)
  const [activeTab, setActiveTab] = useState<"thread" | "notes">("thread")

  const supabase = createClient()

  async function sendReply() {
    if (!reply.trim()) return
    setSending(true)
    try {
      const { data } = await supabase.from("messages").insert({
        ticket_id: ticket.id,
        sender_type: "agent",
        sender_name: "Agent",
        body: reply,
        is_note: isNote,
      }).select().single()
      if (data) setMessages((prev) => [...prev, data])
      setReply("")
    } finally {
      setSending(false)
    }
  }

  async function updateTicket(field: "status" | "priority", value: string) {
    await supabase.from("tickets").update({ [field]: value, ...(field === "status" && value === "resolved" ? { resolved_at: new Date().toISOString() } : {}) }).eq("id", ticket.id)
    setTicket((prev) => ({ ...prev, [field]: value }))
  }

  const visibleMessages = messages.filter((m) =>
    activeTab === "notes" ? m.is_note : !m.is_note
  )

  return (
    <div>
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/dashboard/tickets" className="hover:text-indigo-600">Tickets</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">#{ticket.ticket_number}</span>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main thread */}
        <div className="col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="p-5 border-b border-gray-100">
              <h1 className="text-lg font-semibold text-gray-900">{ticket.subject}</h1>
            </div>

            {/* Tab bar */}
            <div className="flex border-b border-gray-100">
              <button
                onClick={() => setActiveTab("thread")}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${activeTab === "thread" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
              >
                Thread
              </button>
              <button
                onClick={() => setActiveTab("notes")}
                className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${activeTab === "notes" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
              >
                Internal Notes
              </button>
            </div>

            <div className="p-5 space-y-4 min-h-48">
              {visibleMessages.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-8">No messages yet</p>
              )}
              {visibleMessages.map((msg) => (
                <div key={msg.id} className={`flex gap-3 ${msg.sender_type === "agent" ? "flex-row-reverse" : ""}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${msg.sender_type === "agent" ? "bg-indigo-100 text-indigo-700" : "bg-gray-100 text-gray-600"}`}>
                    {msg.sender_name[0].toUpperCase()}
                  </div>
                  <div className={`max-w-lg rounded-xl px-4 py-3 text-sm ${msg.sender_type === "agent" ? (msg.is_note ? "bg-yellow-50 border border-yellow-200 text-yellow-900" : "bg-indigo-600 text-white") : "bg-gray-50 text-gray-800 border border-gray-100"}`}>
                    <div className="font-medium text-xs mb-1 opacity-70">{msg.sender_name} · {new Date(msg.created_at).toLocaleString()}</div>
                    <p className="whitespace-pre-wrap">{msg.body}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Reply box */}
            <div className="p-5 border-t border-gray-100">
              <div className="flex items-center gap-3 mb-2">
                <label className="flex items-center gap-1.5 text-xs text-gray-500 cursor-pointer">
                  <input type="checkbox" checked={isNote} onChange={(e) => setIsNote(e.target.checked)} className="rounded" />
                  Internal note
                </label>
              </div>
              <textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                rows={3}
                placeholder={isNote ? "Add internal note..." : "Type your reply..."}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
              <div className="flex justify-end mt-2">
                <button
                  onClick={sendReply}
                  disabled={sending || !reply.trim()}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {sending ? "Sending..." : isNote ? "Add note" : "Send reply"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Customer</h3>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-gray-500">Name: </span>
                <span className="text-gray-900">{ticket.customer_name}</span>
              </div>
              <div>
                <span className="text-gray-500">Email: </span>
                <a href={`mailto:${ticket.customer_email}`} className="text-indigo-600 hover:underline">{ticket.customer_email}</a>
              </div>
              <div>
                <span className="text-gray-500">Opened: </span>
                <span className="text-gray-900">{new Date(ticket.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Properties</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Status</label>
                <select
                  value={ticket.status}
                  onChange={(e) => updateTicket("status", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="open">Open</option>
                  <option value="pending">Pending</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Priority</label>
                <select
                  value={ticket.priority}
                  onChange={(e) => updateTicket("priority", e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[ticket.status]}`}>{ticket.status}</span>
            <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${priorityColors[ticket.priority]}`}>{ticket.priority}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
