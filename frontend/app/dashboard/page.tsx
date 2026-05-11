'use client'

import React from 'react'
import { MessageSquare, Users, Calendar, TrendingUp } from 'lucide-react'

export default function DashboardOverview() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Messages" value="1,284" icon={<MessageSquare className="text-blue-500" />} trend="+12% from last week" />
        <StatCard title="New Leads" value="142" icon={<Users className="text-emerald-500" />} trend="+4% from last week" />
        <StatCard title="Appointments" value="38" icon={<Calendar className="text-indigo-500" />} trend="+18% from last week" />
        <StatCard title="AI Handled %" value="84%" icon={<TrendingUp className="text-orange-500" />} trend="+2% from last week" />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Recent Leads</h2>
          <div className="space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                <div>
                  <p className="font-medium text-slate-900">Sarah Jenkins</p>
                  <p className="text-sm text-slate-500">sarah@example.com</p>
                </div>
                <span className="px-2.5 py-1 text-xs font-semibold bg-emerald-100 text-emerald-800 rounded-full">New</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Upcoming Appointments</h2>
          <div className="space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex flex-col items-center justify-center text-blue-700">
                    <span className="text-xs font-bold">OCT</span>
                    <span className="text-sm font-black">2{i}</span>
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">Consultation Call</p>
                    <p className="text-sm text-slate-500">10:00 AM - 10:30 AM</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: string }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
        </div>
        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <p className="text-xs font-medium text-emerald-600">{trend}</p>
    </div>
  )
}
