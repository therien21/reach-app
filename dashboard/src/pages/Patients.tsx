import React, { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts'
import { X, MessageSquare, ChevronRight } from 'lucide-react'

// ─── Mock data ────────────────────────────────────────────────────────────────

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

interface Patient {
  id: string
  name: string
  reachScore: number
  avgSleep: number
  avgActivity: number
  lastVisit: string
  status: 'active' | 'at-risk' | 'inactive'
  sleep7:    number[]
  activity7: number[]
  bodyFeel7: number[]
  pillars: { pillar: string; score: number }[]
  visitHistory: { date: string; note: string }[]
}

const PATIENTS: Patient[] = [
  {
    id: '1', name: 'Marcus T.',  reachScore: 82, avgSleep: 7.4, avgActivity: 35, lastVisit: 'Apr 3',  status: 'active',
    sleep7:    [7.2, 6.8, 7.5, 7.0, 7.8, 7.2, 7.4],
    activity7: [30, 42, 28, 38, 35, 40, 36],
    bodyFeel7: [4, 4, 3, 4, 5, 4, 4],
    pillars: [{ pillar: 'Rest', score: 85 }, { pillar: 'Exercise', score: 90 }, { pillar: 'Attitude', score: 70 }, { pillar: 'Chiro', score: 88 }, { pillar: 'Diet', score: 75 }],
    visitHistory: [{ date: 'Apr 3', note: 'Cervical adjustment. Improving ROM.' }, { date: 'Mar 20', note: 'Full adjustment. Patient reports less tension.' }, { date: 'Mar 6', note: 'Initial evaluation. Postural assessment.' }],
  },
  {
    id: '2', name: 'Sarah K.',   reachScore: 58, avgSleep: 5.8, avgActivity: 18, lastVisit: 'Mar 28', status: 'at-risk',
    sleep7:    [5.5, 6.0, 5.2, 6.1, 5.8, 5.5, 5.7],
    activity7: [12, 20, 15, 22, 18, 14, 19],
    bodyFeel7: [2, 3, 2, 3, 2, 3, 3],
    pillars: [{ pillar: 'Rest', score: 55 }, { pillar: 'Exercise', score: 48 }, { pillar: 'Attitude', score: 60 }, { pillar: 'Chiro', score: 65 }, { pillar: 'Diet', score: 62 }],
    visitHistory: [{ date: 'Mar 28', note: 'Lumbar adjustment. Referred for PT eval.' }, { date: 'Mar 14', note: 'Discussed sleep hygiene. Recommended wind-down routine.' }],
  },
  {
    id: '3', name: 'James R.',   reachScore: 44, avgSleep: 6.1, avgActivity: 12, lastVisit: 'Apr 1',  status: 'at-risk',
    sleep7:    [6.0, 6.5, 5.8, 6.2, 6.0, 5.9, 6.2],
    activity7: [8, 15, 10, 18, 12, 9, 14],
    bodyFeel7: [1, 2, 1, 2, 1, 2, 2],
    pillars: [{ pillar: 'Rest', score: 60 }, { pillar: 'Exercise', score: 28 }, { pillar: 'Attitude', score: 40 }, { pillar: 'Chiro', score: 30 }, { pillar: 'Diet', score: 58 }],
    visitHistory: [{ date: 'Apr 1', note: 'Pain management. Body feel trending down — monitoring.' }, { date: 'Mar 18', note: 'Adjustment + soft tissue work. Moderate improvement.' }],
  },
  {
    id: '4', name: 'Olivia M.',  reachScore: 76, avgSleep: 7.8, avgActivity: 42, lastVisit: 'Apr 5',  status: 'active',
    sleep7:    [7.5, 8.0, 7.8, 7.6, 8.1, 7.9, 7.8],
    activity7: [40, 45, 38, 48, 42, 50, 40],
    bodyFeel7: [4, 5, 4, 4, 5, 5, 4],
    pillars: [{ pillar: 'Rest', score: 92 }, { pillar: 'Exercise', score: 95 }, { pillar: 'Attitude', score: 70 }, { pillar: 'Chiro', score: 75 }, { pillar: 'Diet', score: 65 }],
    visitHistory: [{ date: 'Apr 5', note: 'Maintenance adjustment. Excellent progress.' }],
  },
  {
    id: '5', name: 'Chen W.',    reachScore: 39, avgSleep: 5.2, avgActivity: 10, lastVisit: 'Mar 15', status: 'inactive',
    sleep7:    [5.0, 5.5, 4.8, 5.2, 5.5, 5.0, 5.2],
    activity7: [8, 12, 6, 14, 10, 8, 11],
    bodyFeel7: [2, 2, 3, 2, 2, 3, 2],
    pillars: [{ pillar: 'Rest', score: 42 }, { pillar: 'Exercise', score: 22 }, { pillar: 'Attitude', score: 50 }, { pillar: 'Chiro', score: 40 }, { pillar: 'Diet', score: 38 }],
    visitHistory: [{ date: 'Mar 15', note: 'Patient missed last 2 appointments. Sent reminder.' }],
  },
  {
    id: '6', name: 'Priya S.',   reachScore: 88, avgSleep: 7.9, avgActivity: 48, lastVisit: 'Apr 6',  status: 'active',
    sleep7:    [7.8, 8.0, 7.9, 8.2, 7.7, 8.0, 7.9],
    activity7: [45, 50, 48, 52, 46, 50, 48],
    bodyFeel7: [5, 5, 4, 5, 5, 5, 5],
    pillars: [{ pillar: 'Rest', score: 95 }, { pillar: 'Exercise', score: 98 }, { pillar: 'Attitude', score: 85 }, { pillar: 'Chiro', score: 88 }, { pillar: 'Diet', score: 80 }],
    visitHistory: [{ date: 'Apr 6', note: 'Wellness visit. Top performer — great adherence.' }],
  },
]

const PILLAR_COLORS: Record<string, string> = {
  Rest: 'var(--color-rest)',
  Exercise: 'var(--color-exercise)',
  Attitude: 'var(--color-attitude)',
  Chiro: 'var(--color-chiropractic)',
  Diet: 'var(--color-diet)',
}

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: Patient['status'] }) {
  const map = { active: 'badge-success', 'at-risk': 'badge-warning', inactive: 'badge-muted' }
  const label = { active: 'Active', 'at-risk': 'At Risk', inactive: 'Inactive' }
  return <span className={`badge ${map[status]}`}>{label[status]}</span>
}

// ─── Side panel ───────────────────────────────────────────────────────────────

function PatientPanel({ patient, onClose, onMessage }: {
  patient: Patient
  onClose: () => void
  onMessage: (p: Patient) => void
}) {
  return (
    <div style={{
      position: 'fixed', right: 0, top: 0, bottom: 0, width: 420,
      background: 'var(--color-surface)',
      borderLeft: '1.5px solid var(--color-border)',
      display: 'flex', flexDirection: 'column',
      zIndex: 200, boxShadow: '-8px 0 32px rgba(0,0,0,0.08)',
    }}>
      {/* Header */}
      <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2>{patient.name}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <StatusBadge status={patient.status} />
            <span className="text-muted">REACH {patient.reachScore}</span>
          </div>
        </div>
        <button className="secondary" style={{ padding: '6px 10px', borderRadius: 8 }} onClick={onClose}>
          <X size={16} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* 7-day sleep */}
        <div>
          <div className="section-label" style={{ marginBottom: 10 }}>7-Day Sleep (hrs)</div>
          <ResponsiveContainer width="100%" height={80}>
            <BarChart data={patient.sleep7.map((v, i) => ({ day: DAYS[i], v }))} barSize={20}>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v: number) => [`${v}h`, 'Sleep']} />
              <Bar dataKey="v" fill="var(--color-rest)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* 7-day activity */}
        <div>
          <div className="section-label" style={{ marginBottom: 10 }}>7-Day Activity (min)</div>
          <ResponsiveContainer width="100%" height={80}>
            <BarChart data={patient.activity7.map((v, i) => ({ day: DAYS[i], v }))} barSize={20}>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v: number) => [`${v} min`, 'Active']} />
              <Bar dataKey="v" fill="var(--color-exercise)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Body feel trend */}
        <div>
          <div className="section-label" style={{ marginBottom: 10 }}>Body Feel Trend (1–5)</div>
          <ResponsiveContainer width="100%" height={70}>
            <LineChart data={patient.bodyFeel7.map((v, i) => ({ day: DAYS[i], v }))}>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 5]} hide />
              <Tooltip formatter={(v: number) => [v, 'Body Feel']} />
              <Line type="monotone" dataKey="v" stroke="var(--color-chiropractic)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--color-chiropractic)' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* REACH pillar breakdown */}
        <div>
          <div className="section-label" style={{ marginBottom: 12 }}>REACH Pillar Breakdown</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {patient.pillars.map(({ pillar, score }) => (
              <div key={pillar} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 64, fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)' }}>{pillar}</div>
                <div style={{ flex: 1, height: 8, borderRadius: 4, background: 'var(--color-border)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${score}%`, borderRadius: 4, background: PILLAR_COLORS[pillar] }} />
                </div>
                <div style={{ width: 32, fontSize: 12, fontWeight: 700, textAlign: 'right' }}>{score}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Visit history */}
        <div>
          <div className="section-label" style={{ marginBottom: 10 }}>Visit History</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {patient.visitHistory.map((v, i) => (
              <div key={i} style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--color-bg)', border: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-text-secondary)', marginBottom: 3 }}>{v.date}</div>
                <div style={{ fontSize: 13, color: 'var(--color-text-primary)' }}>{v.note}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div style={{ padding: '16px 24px', borderTop: '1px solid var(--color-border)' }}>
        <button
          className="primary"
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '12px' }}
          onClick={() => onMessage(patient)}
        >
          <MessageSquare size={16} />
          Send Check-In Message
        </button>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Patients() {
  const [selected, setSelected] = useState<Patient | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState<'all' | Patient['status']>('all')

  const filtered = PATIENTS.filter(p => {
    const matchName = p.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchStatus = filter === 'all' || p.status === filter
    return matchName && matchStatus
  })

  function handleMessage(p: Patient) {
    // Navigate to messages with patient pre-selected (could use router state)
    alert(`Compose message to ${p.name} — navigate to Messages tab`)
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1>Patients</h1>
        <p className="text-secondary" style={{ marginTop: 4, fontSize: 14 }}>{PATIENTS.length} patients in your practice</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <input
          type="search"
          placeholder="Search patients…"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={{ maxWidth: 260 }}
        />
        {(['all', 'active', 'at-risk', 'inactive'] as const).map(f => (
          <button
            key={f}
            className={filter === f ? 'primary' : 'secondary'}
            style={{ padding: '7px 14px', fontSize: 13 }}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All' : f === 'at-risk' ? 'At Risk' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>REACH Score</th>
              <th>Avg Sleep</th>
              <th>Avg Activity</th>
              <th>Last Visit</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} onClick={() => setSelected(p)}>
                <td style={{ fontWeight: 700 }}>{p.name}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 48, height: 6, borderRadius: 3, background: 'var(--color-border)', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${p.reachScore}%`,
                        borderRadius: 3,
                        background: p.reachScore >= 75 ? 'var(--color-success)' : p.reachScore >= 50 ? 'var(--color-warning)' : 'var(--color-danger)',
                      }} />
                    </div>
                    <span style={{ fontWeight: 700 }}>{p.reachScore}</span>
                  </div>
                </td>
                <td>{p.avgSleep}h</td>
                <td>{p.avgActivity} min</td>
                <td className="text-secondary">{p.lastVisit}</td>
                <td><StatusBadge status={p.status} /></td>
                <td><ChevronRight size={16} color="var(--color-text-muted)" /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center' }} className="text-muted">No patients match your filter.</div>
        )}
      </div>

      {/* Side panel overlay */}
      {selected && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.2)', zIndex: 199 }}
            onClick={() => setSelected(null)}
          />
          <PatientPanel patient={selected} onClose={() => setSelected(null)} onMessage={handleMessage} />
        </>
      )}
    </div>
  )
}
