'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Send, Bot, User, Loader2 } from 'lucide-react'
import { api } from '../../../lib/api'

interface Msg {
  id: number
  content: string
  sender_type: 'user' | 'bot' | 'lead'
  created_at: string
}

export default function Inbox() {
  const [messages, setMessages] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [aiThinking, setAiThinking] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchMessages()
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const fetchMessages = async () => {
    try {
      setLoading(true)
      const data = await api.get('/messages')
      // API returns newest first, reverse for chat display
      setMessages(data.reverse())
    } catch (err: any) {
      console.error('Failed to fetch messages:', err.message)
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || sending) return

    const userText = input.trim()
    setInput('')
    setSending(true)

    try {
      // Send user message
      const userMsg = await api.post('/messages/send', {
        content: userText,
        sender_type: 'user'
      })
      setMessages(prev => [...prev, userMsg])

      // Get AI reply
      setAiThinking(true)
      const aiReply = await api.post('/messages/ai-reply', {
        message: userText
      })

      // Add bot message locally
      const botMsg: Msg = {
        id: Date.now(),
        content: aiReply.reply,
        sender_type: 'bot',
        created_at: new Date().toISOString()
      }
      setMessages(prev => [...prev, botMsg])
    } catch (err: any) {
      console.error('Failed to send message:', err.message)
    } finally {
      setSending(false)
      setAiThinking(false)
    }
  }

  return (
    <div className="flex h-[calc(100vh-theme(spacing.16))] md:h-screen">
      {/* Contact List */}
      <div className="w-80 bg-white border-r border-slate-200 hidden lg:flex lg:flex-col">
        <div className="p-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">Conversations</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 border-b border-slate-50 cursor-pointer bg-blue-50/50">
            <div className="flex justify-between items-start mb-1">
              <span className="font-semibold text-sm text-slate-900">AI Chat</span>
              <span className="text-xs text-slate-500">Now</span>
            </div>
            <p className="text-sm text-slate-600 truncate">Chat with your AI receptionist</p>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-slate-50">
        <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900">AI Receptionist</h3>
            <p className="text-xs text-emerald-600 font-medium">Online • AI Active</p>
          </div>
          <span className="text-xs text-slate-400">{messages.length} messages</span>
        </div>

        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <Loader2 size={24} className="animate-spin mb-2" />
              <p className="text-sm">Loading messages...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <Bot size={40} className="mb-3 text-slate-300" />
              <p className="text-sm">No messages yet. Start a conversation!</p>
            </div>
          ) : (
            messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.sender_type === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex max-w-[70%] ${msg.sender_type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    msg.sender_type === 'bot' ? 'bg-blue-100 text-blue-600' :
                    msg.sender_type === 'user' ? 'bg-slate-800 text-white' :
                    'bg-slate-200 text-slate-600'
                  } ${msg.sender_type === 'user' ? 'ml-3' : 'mr-3'}`}>
                    {msg.sender_type === 'bot' ? <Bot size={16} /> : <User size={16} />}
                  </div>
                  <div className={`p-3 rounded-2xl text-sm ${
                    msg.sender_type === 'user' ? 'bg-blue-600 text-white rounded-tr-sm' :
                    'bg-white border border-slate-200 text-slate-800 rounded-tl-sm shadow-sm'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              </div>
            ))
          )}

          {aiThinking && (
            <div className="flex justify-start">
              <div className="flex flex-row">
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-blue-100 text-blue-600 mr-3">
                  <Bot size={16} />
                </div>
                <div className="p-3 rounded-2xl rounded-tl-sm bg-white border border-slate-200 text-slate-400 text-sm flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin" />
                  AI is thinking...
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 bg-white border-t border-slate-200">
          <form onSubmit={sendMessage} className="flex gap-2">
            <input
              type="text"
              placeholder="Type a message to test AI..."
              className="flex-1 px-4 py-2 bg-slate-100 border-transparent rounded-full focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={sending}
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
