'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Bot, MessageSquare, Calendar, Users, BookOpen, Settings, BarChart, LogOut } from 'lucide-react'
import { api } from '../../lib/api'
//k
const navigation = [
  { name: 'Overview', href: '/dashboard', icon: BarChart },
  { name: 'Chat Inbox', href: '/dashboard/inbox', icon: MessageSquare },
  { name: 'Calendar', href: '/dashboard/calendar', icon: Calendar },
  { name: 'Leads CRM', href: '/dashboard/leads', icon: Users },
  { name: 'Knowledge Base', href: '/dashboard/kb', icon: BookOpen },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [userEmail, setUserEmail] = useState('')
  const [businessName, setBusinessName] = useState('')

  useEffect(() => {
    // Check auth
    const token = localStorage.getItem('access_token')
    if (!token) {
      window.location.href = '/login'
      return
    }

    // Fetch user info
    api.get('/auth/me')
      .then(user => {
        setUserEmail(user.email || '')
      })
      .catch(() => {
        localStorage.removeItem('access_token')
        window.location.href = '/login'
      })

    // Fetch business info
    api.get('/business/me')
      .then(biz => {
        setBusinessName(biz.name || '')
      })
      .catch(() => {})
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    window.location.href = '/login'
  }

  const initials = userEmail
    ? userEmail.substring(0, 2).toUpperCase()
    : '??'

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-slate-200 flex-shrink-0 hidden md:flex md:flex-col">
        <div className="h-16 flex items-center px-6 border-b border-slate-100">
          <Bot className="w-6 h-6 text-blue-600 mr-2" />
          <span className="font-bold text-slate-900">{businessName || 'AI Front Desk'}</span>
        </div>
        <div className="flex-1 overflow-y-auto py-4">
          <nav className="px-3 space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <item.icon
                    className={`mr-3 h-5 w-5 flex-shrink-0 ${
                      isActive ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  {item.name}
                </Link>
              )
            })}
          </nav>
        </div>
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-sm">
              {initials}
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium text-slate-700 truncate">{userEmail || 'Loading...'}</p>
              <button
                onClick={handleLogout}
                className="text-xs font-medium text-slate-500 hover:text-red-600 flex items-center gap-1 transition-colors"
              >
                <LogOut size={10} />
                Log out
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <main className="flex-1 overflow-y-auto bg-slate-50">
          {children}
        </main>
      </div>
    </div>
  )
}
