import React from 'react'
import Link from 'next/link'
import { Bot, Calendar, Users, MessageSquare, ArrowRight, CheckCircle2 } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="px-6 lg:px-14 py-6 flex items-center justify-between border-b bg-white border-slate-100">
        <div className="flex items-center gap-2">
          <Bot className="w-8 h-8 text-blue-600" />
          <span className="text-xl font-bold tracking-tight text-slate-900">AI Front Desk</span>
        </div>
        <nav className="flex gap-4">
          <Link href="/login" className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
            Login
          </Link>
          <Link href="/signup" className="px-4 py-2 text-sm font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-colors shadow-sm">
            Get Started Free
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col">
        {/* Hero Section */}
        <section className="w-full py-24 md:py-32 lg:py-48 px-6 text-center flex flex-col items-center max-w-5xl mx-auto">
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-blue-100 text-blue-800 mb-8">
            New: Open-source local AI support
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 drop-shadow-sm">
            Your business needs a <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Smart Receptionist</span>
          </h1>
          <p className="max-w-[700px] text-lg text-slate-600 mb-10 leading-relaxed">
            Automate customer service, capture leads, and book appointments 24/7. AI Front Desk gives small businesses enterprise-grade AI without the enterprise price tag.
          </p>
          <div className="flex gap-4">
            <Link href="/signup" className="group flex items-center gap-2 px-8 py-4 bg-blue-600 text-white font-medium rounded-full hover:bg-blue-700 transition-all shadow-md hover:shadow-lg">
              Start Free Trial <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </section>

        {/* Features Grid */}
        <section className="w-full py-20 bg-white">
          <div className="max-w-6xl mx-auto px-6">
            <h2 className="text-3xl font-bold text-center mb-16 text-slate-900">Everything you need to scale</h2>
            <div className="grid md:grid-cols-3 gap-10">
              <FeatureCard 
                icon={<MessageSquare className="w-6 h-6 text-indigo-500" />}
                title="AI Chat Inbox"
                desc="Train the AI on your knowledge base to instantly reply to customer questions day or night."
              />
              <FeatureCard 
                icon={<Calendar className="w-6 h-6 text-emerald-500" />}
                title="Smart Booking"
                desc="Let AI seamlessly handle your calendar, finding open slots and confirming appointments."
              />
              <FeatureCard 
                icon={<Users className="w-6 h-6 text-orange-500" />}
                title="Lead CRM"
                desc="Automatically capture contact information from chat and qualify high-intent prospects."
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="py-10 border-t border-slate-200 bg-white text-center">
        <p className="text-sm text-slate-500">© 2026 AI Front Desk. All rights reserved.</p>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-xl transition-shadow duration-300">
      <div className="w-12 h-12 rounded-lg bg-white shadow-sm border border-slate-200 flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-600 leading-relaxed">{desc}</p>
    </div>
  )
}
