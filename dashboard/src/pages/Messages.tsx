import React, { useState, useRef, useEffect } from 'react'
import { Send, AlertCircle, Clock, CheckCheck } from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Msg {
  id: string
  from: 'practice' | 'patient'
  body: string
  time: string
  read: boolean
}

interface Convo {
  patientId: string
  name: string
  avatar: string
  lastMsg: string
  lastTime: string
  unread: number
  status: 'active' | 'at-risk' | 'inactive'
  messages: Msg[]
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const CONVOS: Convo[] = [
  {
    patientId: '1', name: 'Marcus T.', avatar: 'MT',
    lastMsg: 'Feeling much better after yesterday!', lastTime: '9:42 AM', unread: 0,
    status: 'active',
    messages: [
      { id: '1', from: 'practice', body: 'Hi Marcus! How are you feeling after your adjustment last week?', time: 'Mon 10:00 AM', read: true },
      { id: '2', from: 'patient', body: 'So much better honestly. The neck tension is almost gone.', time: 'Mon 11:15 AM', read: true },
      { id: '3', from: 'practice', body: 'Excellent! Keep up with those stretches we discussed. See you Thursday.', time: 'Mon 11:20 AM', read: true },
      { id: '4', from: 'patient', body: 'Feeling much better after yesterday!', time: '9:42 AM', read: false },
    ],
  },
  {
    patientId: '2', name: 'Sarah K.', avatar: 'SK',
    lastMsg: 'Ok, I\'ll try to get more sleep this week.', lastTime: 'Yesterday', unread: 1,
    status: 'at-risk',
    messages: [
      { id: '1', from: 'practice', body: 'Sarah, we noticed your sleep has been averaging under 6 hours this week. How are you doing?', time: 'Yesterday 2:00 PM', read: true },
      { id: '2', from: 'patient', body: 'Yeah work has been crazy. I\'ve been staying up late to finish projects.', time: 'Yesterday 4:30 PM', read: true },
      { id: '3', from: 'practice', body: 'We understand — chronic sleep loss can really affect your recovery progress. Try setting a firm bedtime for a few nights and see if that helps.', time: 'Yesterday 4:45 PM', read: true },
      { id: '4', from: 'patient', body: 'Ok, I\'ll try to get more sleep this week.', time: 'Yesterday 5:10 PM', read: false },
    ],
  },
  {
    patientId: '3', name: 'James R.', avatar: 'JR',
    lastMsg: 'My back is really bad today.', lastTime: 'Yesterday', unread: 2,
    status: 'at-risk',
    messages: [
      { id: '1', from: 'patient', body: 'My back is really bad today.', time: 'Yesterday 8:00 AM', read: false },
      { id: '2', from: 'patient', body: 'Should I come in earlier than my scheduled appointment?', time: 'Yesterday 8:02 AM', read: false },
    ],
  },
  {
    patientId: '4', name: 'Olivia M.', avatar: 'OM',
    lastMsg: 'Thanks, will do!', lastTime: 'Apr 5', unread: 0,
    status: 'active',
    messages: [
      { id: '1', from: 'practice', body: 'Olivia — great session today. Keep up those hip stretches.', time: 'Apr 5 5:00 PM', read: true },
      { id: '2', from: 'patient', body: 'Thanks, will do!', time: 'Apr 5 5:20 PM', read: true },
    ],
  },
  {
    patientId: '5', name: 'Chen W.', avatar: 'CW',
    lastMsg: 'Sure, next week works.', lastTime: 'Mar 15', unread: 0,
    status: 'inactive',
    messages: [
      { id: '1', from: 'practice', body: 'Hi Chen, we missed you at your last two appointments. Would you like to reschedule?', time: 'Mar 15 9:00 AM', read: true },
      { id: '2', from: 'patient', body: 'Sure, next week works.', time: 'Mar 15 2:00 PM', read: true },
    ],
  },
]

const SUGGESTIONS = [
  {
    patientId: '3',
    name: 'James R.',
    type: 'urgent',
    text: 'James has 2 unread messages about back pain — respond now.',
  },
  {
    patientId: '5',
    name: 'Chen W.',
    type: 'warning',
    text: "Chen hasn't logged in 7 days — send a check-in?",
  },
  {
    patientId: '2',
    name: 'Sarah K.',
    type: 'warning',
    text: 'Sarah\'s sleep avg dropped below 6h — follow up on recovery.',
  },
]

// ─── Avatar ───────────────────────────────────────────────────────────────────

function Avatar({ initials, color }: { initials: string; color: string }) {
  return (
    <div style={{
      width: 38, height: 38, borderRadius: '50%',
      background: color, color: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 13, fontWeight: 800, flexShrink: 0,
    }}>{initials}</div>
  )
}

const AVATAR_COLORS: Record<string, string> = {
  MT: 'var(--color-rest)',
  SK: 'var(--color-exercise)',
  JR: 'var(--color-danger)',
  OM: 'var(--color-chiropractic)',
  CW: 'var(--color-attitude)',
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Messages() {
  const [convos, setConvos] = useState<Convo[]>(CONVOS)
  const [activeId, setActiveId] = useState<string>(CONVOS[0].patientId)
  const [draft, setDraft] = useState('')
  const msgEndRef = useRef<HTMLDivElement>(null)

  const active = convos.find(c => c.patientId === activeId)!

  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeId, active?.messages.length])

  function openConvo(id: string) {
    setActiveId(id)
    setConvos(prev => prev.map(c =>
      c.patientId === id ? { ...c, unread: 0, messages: c.messages.map(m => ({ ...m, read: true })) } : c
    ))
  }

  function send() {
    const body = draft.trim()
    if (!body) return
    const newMsg: Msg = {
      id: Date.now().toString(),
      from: 'practice',
      body,
      time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      read: true,
    }
    setConvos(prev => prev.map(c =>
      c.patientId === activeId
        ? { ...c, messages: [...c.messages, newMsg], lastMsg: body, lastTime: 'Just now' }
        : c
    ))
    setDraft('')
  }

  const totalUnread = convos.reduce((s, c) => s + c.unread, 0)

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1>Messages {totalUnread > 0 && <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 22, height: 22, borderRadius: '50%',
          background: 'var(--color-danger)', color: '#fff',
          fontSize: 12, fontWeight: 800, marginLeft: 8, verticalAlign: 'middle',
        }}>{totalUnread}</span>}</h1>
      </div>

      {/* Smart suggestions */}
      {SUGGESTIONS.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div className="section-label" style={{ marginBottom: 10 }}>Smart Suggestions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {SUGGESTIONS.map(s => (
              <div key={s.patientId} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 14px', borderRadius: 10,
                background: s.type === 'urgent' ? '#FF3B3008' : '#FF950008',
                border: `1px solid ${s.type === 'urgent' ? '#FF3B3025' : '#FF950025'}`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <AlertCircle size={15} color={s.type === 'urgent' ? 'var(--color-danger)' : 'var(--color-warning)'} />
                  <span style={{ fontSize: 13, color: 'var(--color-text-primary)' }}>{s.text}</span>
                </div>
                <button
                  className="secondary"
                  style={{ fontSize: 12, padding: '5px 12px' }}
                  onClick={() => openConvo(s.patientId)}
                >
                  Open
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Messaging panel */}
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 0, borderRadius: 16, overflow: 'hidden', border: '1.5px solid var(--color-border)', background: 'var(--color-surface)' }}>

        {/* Conversation list */}
        <div style={{ borderRight: '1.5px solid var(--color-border)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--color-border)', fontWeight: 700, fontSize: 13, color: 'var(--color-text-secondary)' }}>
            Conversations
          </div>
          {convos.map(c => (
            <div
              key={c.patientId}
              onClick={() => openConvo(c.patientId)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 16px', cursor: 'pointer',
                background: c.patientId === activeId ? 'var(--color-bg)' : 'transparent',
                borderBottom: '1px solid var(--color-border)',
                transition: 'background 0.1s',
              }}
            >
              <Avatar initials={c.avatar} color={AVATAR_COLORS[c.avatar]} />
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{c.name}</span>
                  <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{c.lastTime}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 2 }}>
                  {c.lastMsg}
                </div>
              </div>
              {c.unread > 0 && (
                <div style={{
                  width: 18, height: 18, borderRadius: '50%',
                  background: 'var(--color-danger)', color: '#fff',
                  fontSize: 11, fontWeight: 800,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>{c.unread}</div>
              )}
            </div>
          ))}
        </div>

        {/* Chat panel */}
        <div style={{ display: 'flex', flexDirection: 'column', height: 520 }}>
          {/* Chat header */}
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <Avatar initials={active.avatar} color={AVATAR_COLORS[active.avatar]} />
            <div>
              <div style={{ fontWeight: 700 }}>{active.name}</div>
              <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                {active.status === 'active' ? '● Active' : active.status === 'at-risk' ? '⚠ At Risk' : '○ Inactive'}
              </div>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {active.messages.map(msg => (
              <div key={msg.id} style={{
                display: 'flex',
                justifyContent: msg.from === 'practice' ? 'flex-end' : 'flex-start',
              }}>
                <div style={{
                  maxWidth: '70%',
                  padding: '10px 14px',
                  borderRadius: msg.from === 'practice' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                  background: msg.from === 'practice' ? 'var(--color-text-primary)' : 'var(--color-bg)',
                  color: msg.from === 'practice' ? '#fff' : 'var(--color-text-primary)',
                  border: msg.from === 'patient' ? '1px solid var(--color-border)' : 'none',
                  fontSize: 14,
                  lineHeight: 1.5,
                }}>
                  <div>{msg.body}</div>
                  <div style={{
                    fontSize: 11,
                    marginTop: 4,
                    color: msg.from === 'practice' ? 'rgba(255,255,255,0.55)' : 'var(--color-text-muted)',
                    display: 'flex', alignItems: 'center', gap: 4,
                    justifyContent: msg.from === 'practice' ? 'flex-end' : 'flex-start',
                  }}>
                    {msg.time}
                    {msg.from === 'practice' && (
                      <CheckCheck size={11} />
                    )}
                  </div>
                </div>
              </div>
            ))}
            <div ref={msgEndRef} />
          </div>

          {/* Compose */}
          <div style={{ padding: '12px 16px', borderTop: '1px solid var(--color-border)', display: 'flex', gap: 10 }}>
            <textarea
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              placeholder={`Message ${active.name}…`}
              rows={1}
              style={{ flex: 1, resize: 'none', borderRadius: 10, padding: '10px 14px', fontSize: 14, lineHeight: 1.5 }}
            />
            <button
              className="primary"
              style={{ padding: '10px 14px', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 6 }}
              onClick={send}
              disabled={!draft.trim()}
            >
              <Send size={16} />
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
