'use client'

import React, { useState, useEffect } from 'react'
import { Plus, Trash2, Search, X, Loader2 } from 'lucide-react'
import { api } from '../../../lib/api'

interface KBEntry {
  id: number
  question: string
  answer: string
  created_at: string
}

export default function KnowledgeBase() {
  const [faqs, setFaqs] = useState<KBEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [newQ, setNewQ] = useState('')
  const [newA, setNewA] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchKB()
  }, [])

  const fetchKB = async () => {
    try {
      setLoading(true)
      const data = await api.get('/kb')
      setFaqs(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addEntry = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newQ.trim() || !newA.trim()) return
    setSaving(true)
    try {
      const item = await api.post('/kb', { question: newQ, answer: newA })
      setFaqs([...faqs, item])
      setNewQ('')
      setNewA('')
      setShowForm(false)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const deleteEntry = async (id: number) => {
    try {
      await api.delete(`/kb/${id}`)
      setFaqs(faqs.filter(f => f.id !== id))
    } catch (err: any) {
      setError(err.message)
    }
  }

  const filtered = faqs.filter(
    f =>
      f.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.answer.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Knowledge Base</h1>
          <p className="text-sm text-slate-500 mt-1">Train your AI receptionist with FAQs and business information.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors shadow-sm text-sm font-medium"
        >
          {showForm ? <X size={16} /> : <Plus size={16} />}
          {showForm ? 'Cancel' : 'Add Entry'}
        </button>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded relative text-sm">
          {error}
          <button onClick={() => setError('')} className="absolute top-2 right-2 text-red-400 hover:text-red-600">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Add Entry Form */}
      {showForm && (
        <form onSubmit={addEntry} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Question</label>
            <input
              type="text"
              value={newQ}
              onChange={e => setNewQ(e.target.value)}
              placeholder="e.g. What are your business hours?"
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Answer</label>
            <textarea
              value={newA}
              onChange={e => setNewA(e.target.value)}
              placeholder="e.g. We are open Monday-Friday 9AM-5PM."
              rows={3}
              className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              required
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-50 flex items-center gap-2"
          >
            {saving && <Loader2 size={14} className="animate-spin" />}
            {saving ? 'Saving...' : 'Save Entry'}
          </button>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="relative w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search knowledge base..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <span className="text-xs text-slate-500">{filtered.length} entries</span>
        </div>

        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-400">
            <Loader2 size={24} className="animate-spin mb-2" />
            <p className="text-sm">Loading knowledge base...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <p className="text-sm">{faqs.length === 0 ? 'No entries yet. Add your first FAQ!' : 'No results found.'}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map(faq => (
              <div key={faq.id} className="p-6 hover:bg-slate-50 transition-colors flex gap-6 group">
                <div className="flex-1 space-y-2">
                  <div className="flex items-start gap-3">
                    <span className="font-bold text-slate-400 mt-0.5">Q.</span>
                    <p className="font-semibold text-slate-900">{faq.question}</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="font-bold text-blue-400 mt-0.5">A.</span>
                    <p className="text-slate-600 leading-relaxed">{faq.answer}</p>
                  </div>
                </div>
                <div className="w-8 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => deleteEntry(faq.id)}
                    className="text-slate-400 hover:text-red-500 p-1"
                  >
                    <Trash2 size={18} />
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
