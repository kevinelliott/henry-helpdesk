import Link from "next/link"

const features = [
  { title: "Unified Inbox", desc: "Manage all your customer emails from one organized place.", icon: "📬" },
  { title: "Smart Ticketing", desc: "Auto-assign tickets, set priorities, and track response times.", icon: "🎫" },
  { title: "Team Collaboration", desc: "Internal notes, assignments, and real-time status updates.", icon: "🤝" },
  { title: "Customer Portal", desc: "Public submission forms so customers can open tickets anytime.", icon: "🌐" },
  { title: "REST API + MCP", desc: "Integrate with your stack or use AI agents via MCP protocol.", icon: "🔌" },
  { title: "Analytics", desc: "Track open tickets, resolution times, and team performance.", icon: "📊" },
]

const pricing = [
  {
    name: "Free", price: "$0", period: "/mo", inboxes: "1 inbox",
    desc: "Perfect for freelancers and solo founders",
    features: ["1 team member", "100 tickets/mo", "Email support", "Public submit form", "REST API"],
    cta: "Get started free", href: "/signup", highlight: false,
  },
  {
    name: "Pro", price: "$9", period: "/mo", inboxes: "3 inboxes",
    desc: "For small teams that need more power",
    features: ["5 team members", "Unlimited tickets", "Priority support", "Internal notes", "MCP API", "Analytics"],
    cta: "Start Pro trial", href: "/signup?plan=pro", highlight: true,
  },
  {
    name: "Growth", price: "$29", period: "/mo", inboxes: "Unlimited inboxes",
    desc: "Scale without limits",
    features: ["Unlimited members", "Unlimited tickets", "Dedicated support", "Custom domain", "Webhooks", "SSO"],
    cta: "Start Growth trial", href: "/signup?plan=growth", highlight: false,
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">H</span>
            </div>
            <span className="font-semibold text-gray-900 text-lg">Henry Helpdesk</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-gray-600 hover:text-gray-900">Sign in</Link>
            <Link href="/signup" className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-sm font-medium px-3 py-1 rounded-full mb-6">
          vs Freshdesk $15/mo · Zendesk $55/mo
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 leading-tight mb-6">
          Support that doesn&apos;t<br /><span className="text-indigo-600">cost a fortune</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-8">
          Henry Helpdesk gives your team everything you need to deliver great customer support —
          without the bloated pricing of Freshdesk or Zendesk.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/signup" className="bg-indigo-600 text-white px-8 py-3 rounded-lg text-base font-medium hover:bg-indigo-700 transition-colors">
            Start for free
          </Link>
          <Link href="#pricing" className="border border-gray-200 text-gray-700 px-8 py-3 rounded-lg text-base font-medium hover:bg-gray-50 transition-colors">
            View pricing
          </Link>
        </div>
        <p className="text-sm text-gray-400 mt-4">No credit card required · Free forever plan available</p>
      </section>

      <section className="bg-gray-50 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="text-2xl font-bold text-indigo-600">$0-$29</div>
              <div className="text-sm text-gray-500 mt-1">Henry Helpdesk</div>
              <div className="text-xs text-green-600 font-medium mt-2">You are here</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 opacity-60">
              <div className="text-2xl font-bold text-gray-400">$15+</div>
              <div className="text-sm text-gray-500 mt-1">Freshdesk</div>
              <div className="text-xs text-gray-400 mt-2">per agent/mo</div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 opacity-60">
              <div className="text-2xl font-bold text-gray-400">$55+</div>
              <div className="text-sm text-gray-500 mt-1">Zendesk</div>
              <div className="text-xs text-gray-400 mt-2">per agent/mo</div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Everything your support team needs</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="border border-gray-100 rounded-xl p-6 hover:shadow-md transition-shadow">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="bg-gray-50 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Simple, transparent pricing</h2>
          <p className="text-center text-gray-500 mb-12">No per-agent fees. No surprises. Cancel anytime.</p>
          <div className="grid sm:grid-cols-3 gap-6 items-start">
            {pricing.map((plan) => (
              <div key={plan.name} className={`rounded-2xl p-8 ${plan.highlight ? "bg-indigo-600 text-white shadow-xl" : "bg-white border border-gray-100 shadow-sm"}`}>
                <div className={`text-sm font-medium mb-1 ${plan.highlight ? "text-indigo-200" : "text-gray-500"}`}>{plan.inboxes}</div>
                <div className="text-2xl font-bold mb-1">{plan.name}</div>
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className={`text-sm ${plan.highlight ? "text-indigo-200" : "text-gray-400"}`}>{plan.period}</span>
                </div>
                <p className={`text-sm mb-6 ${plan.highlight ? "text-indigo-200" : "text-gray-500"}`}>{plan.desc}</p>
                <ul className="space-y-2 mb-8">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2 text-sm">
                      <span className={plan.highlight ? "text-indigo-200" : "text-indigo-600"}>check</span>
                      {feat}
                    </li>
                  ))}
                </ul>
                <Link href={plan.href} className={`block text-center py-2.5 rounded-lg text-sm font-medium transition-colors ${plan.highlight ? "bg-white text-indigo-600 hover:bg-indigo-50" : "bg-indigo-600 text-white hover:bg-indigo-700"}`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center">
              <span className="text-white font-bold text-xs">H</span>
            </div>
            <span className="text-sm font-medium text-gray-700">Henry Helpdesk</span>
          </div>
          <p className="text-sm text-gray-400">2025 Henry Helpdesk. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
