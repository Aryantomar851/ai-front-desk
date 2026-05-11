'use client'

import React, { useState, useEffect } from 'react'
import { Plus, Search, Trash2, Loader2, Phone, Mail, User as UserIcon } from 'lucide-react'
import { api } from '../../../lib/api'

interface Lead {
  id: number
  name: string
  email: string
  phone: string
  status: string
  created_at: string
}

export default function LeadsCRM() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchLeads()
  }, [])

  const fetchLeads = async () => {
    try {
      setLoading(true)
      const data = await api.get('/leads')
      setLeads(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const addLead = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    setSaving(true)
    try {
      const item = await api.post('/leads', { name: newName, email: newEmail, phone: newPhone })
      setLeads([...leads, item])
      setNewName('')
      setNewEmail('')
      setNewPhone('')
      setShowForm(false)
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const deleteLead = async (id: number) => {
    try {
      await api.delete(`/leads/${id}`)
      setLeads(leads.filter(l => l.id !== id))
    } catch (err) {
      console.error(err)
    }
  }

  const filtered = leads.filter(
    l => l.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
         (l.email && l.email.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leads CRM</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your contacts and customer relationships.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors shadow-sm text-sm font-medium flex items-center gap-2"
        >
          <Plus size={16} /> Add Lead
        </button>
      </div>

      {showForm && (
        <form onSubmit={addLead} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6 flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-700 mb-1">Name</label>
            <input required type="text" value={newName} onChange={e => setNewName(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm" placeholder="John Doe" />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
            <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm" placeholder="john@example.com" />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
            <input type="tel" value={newPhone} onChange={e => setNewPhone(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm" placeholder="+1 234 567 890" />
          </div>
          <button type="submit" disabled={saving} className="bg-emerald-600 text-white px-6 py-2 rounded-md hover:bg-emerald-700 transition-colors text-sm font-medium disabled:opacity-50">
            {saving ? 'Saving...' : 'Save'}
          </button>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="relative w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Search leads..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-9 pr-4 py-1.5 text-sm border border-slate-300 rounded-md" />
          </div>
          <span className="text-xs text-slate-500">{filtered.length} leads</span>
        </div>

        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-400">
            <Loader2 size={24} className="animate-spin mb-2" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-sm">No leads found.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map(lead => (
              <div key={lead.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                    {lead.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{lead.name}</h3>
                    <div className="flex gap-4 mt-1 text-xs text-slate-500">
                      {lead.email && <span className="flex items-center gap-1"><Mail size={12}/> {lead.email}</span>}
                      {lead.phone && <span className="flex items-center gap-1"><Phone size={12}/> {lead.phone}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-full capitalize">{lead.status}</span>
                  <button onClick={() => deleteLead(lead.id)} className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
