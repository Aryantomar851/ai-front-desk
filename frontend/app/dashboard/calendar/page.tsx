'use client'

import React, { useState, useEffect } from 'react'
import { Plus, Calendar as CalendarIcon, Clock, Loader2 } from 'lucide-react'
import { api } from '../../../lib/api'

interface Appointment {
  id: number
  lead_id: number
  start_time: string
  end_time: string
  status: string
}

interface Lead {
  id: number
  name: string
}

export default function CalendarPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newLeadId, setNewLeadId] = useState('')
  const [newStartTime, setNewStartTime] = useState('')
  const [newEndTime, setNewEndTime] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [appts, leadsData] = await Promise.all([
        api.get('/appointments'),
        api.get('/leads')
      ])
      setAppointments(appts)
      setLeads(leadsData)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getLeadName = (id: number) => leads.find(l => l.id === id)?.name || 'Unknown'

  const createAppointment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newLeadId || !newStartTime || !newEndTime) return
    
    setSaving(true)
    setError('')
    try {
      const item = await api.post('/appointments', {
        lead_id: parseInt(newLeadId),
        start_time: new Date(newStartTime).toISOString(),
        end_time: new Date(newEndTime).toISOString()
      })
      setAppointments([...appointments, item].sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()))
      setShowForm(false)
      setNewLeadId('')
      setNewStartTime('')
      setNewEndTime('')
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to create appointment')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Calendar</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your schedule and appointments.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors shadow-sm text-sm font-medium flex items-center gap-2"
        >
          <Plus size={16} /> {showForm ? 'Cancel' : 'New Appointment'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={createAppointment} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6">
          {error && <div className="mb-4 text-sm text-red-600 bg-red-50 p-3 rounded-md border border-red-200">{error}</div>}
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-slate-700 mb-1">Lead / Client</label>
            <select required value={newLeadId} onChange={e => setNewLeadId(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm">
              <option value="">Select a Lead...</option>
              {leads.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-slate-700 mb-1">Start Time</label>
            <input required type="datetime-local" value={newStartTime} onChange={e => setNewStartTime(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm" />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-slate-700 mb-1">End Time</label>
            <input required type="datetime-local" value={newEndTime} onChange={e => setNewEndTime(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm" />
          </div>
            <button type="submit" disabled={saving} className="bg-emerald-600 text-white px-6 py-2 rounded-md hover:bg-emerald-700 transition-colors text-sm font-medium disabled:opacity-50">
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-400">
            <Loader2 size={24} className="animate-spin mb-2" />
          </div>
        ) : appointments.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-sm">No appointments scheduled.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {appointments.map(apt => {
              const start = new Date(apt.start_time)
              return (
                <div key={apt.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-indigo-50 flex flex-col items-center justify-center text-indigo-700 border border-indigo-100">
                      <span className="text-xs font-bold uppercase">{start.toLocaleString('default', { month: 'short' })}</span>
                      <span className="text-lg font-black">{start.getDate()}</span>
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">Meeting with {getLeadName(apt.lead_id)}</h3>
                      <div className="flex gap-4 mt-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Clock size={12}/> {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 text-xs font-semibold rounded-full capitalize ${
                    apt.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' :
                    apt.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>
                    {apt.status}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
