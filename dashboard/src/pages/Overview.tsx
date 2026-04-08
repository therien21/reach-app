import React, { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from 'recharts'
import { Users, Moon, Zap, Star, AlertCircle } from 'lucide-react'

// ─── Mock data (replace with Supabase queries once configured) ───────────────

const SEVEN_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const engagementData = SEVEN_DAYS.map((day, i) => ({
  day,
  logged: Math.round(18 + Math.random() * 8),
  total: 26,
}))

const sleepSparkline  = [6.8, 7.1, 6.5, 7.4, 7.0, 6.9, 7.3].map((v, i) => ({ i, v }))
const activitySparkline = [24, 32, 19, 38, 30, 27, 35].map((v, i) => ({ i, v }))
const reachSparkline  = [72, 68, 74, 78, 71, 75, 79].map((v, i) => ({ i, v }))

const ALERTS = [
  { name: 'Marcus T.',   issue: 'Sleep avg 5.1 hrs (3-day)',  severity: 'danger',  days: 3 },
  { name: 'Sarah K.',    issue: 'No log in 4 days',           severity: 'warning', days: 4 },
  { name: 'James R.',    issue: 'Body feel dropped to 1/5',   severity: 'danger',  days: 1 },
  { name: 'Olivia M.',   issue: 'Activity < 10 min (2-day)',  severity: 'warning', days: 2 },
  { name: 'Chen W.',     issue: 'REACH score below 40',       severity: 'warning', days: 1 },
]

// ─── Stat Card ────────────────────────────────────────────────────────────────

interface StatCardProps {
  icon: React.ReactNode
  iconColor: string
  label: string
  value: string
  sub: string
  sparkData: { i: number; v: number }[]
  sparkColor: string
}

function StatCard({ icon, iconColor, label, value, sub, sparkData, sparkColor }: StatCardProps) {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: `${iconColor}18`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: iconColor,
        }}>{icon}</div>
        <ResponsiveContainer width={80} height={36}>
          <LineChart data={sparkData}>
            <Line type="monotone" dataKey="v" stroke={sparkColor} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div>
        <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--color-text-primary)', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>{label}</div>
        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>{sub}</div>
      </div>
    </div>
  )
}

// ─── Custom tooltip ───────────────────────────────────────────────────────────

function EngagementTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  const { logged, total } = payload[0]?.payload ?? {}
  return (
    <div style={{
      background: 'var(--color-surface)', border: '1px solid var(--color-border)',
      borderRadius: 10, padding: '10px 14px', fontSize: 13,
    }}>
      <div style={{ fontWeight: 700, marginBottom: 4 }}>{label}</div>
      <div style={{ color: 'var(--color-chiropractic)' }}>{logged}/{total} patients logged</div>
      <div style={{ color: 'var(--color-text-muted)' }}>{Math.round((logged / total) * 100)}% engagement</div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Overview() {
  const avgEngagement = useMemo(
    () => Math.round(engagementData.reduce((s, d) => s + d.logged, 0) / engagementData.length),
    [],
  )

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1>Good morning, Dr. Thiesing</h1>
        <p className="text-secondary" style={{ marginTop: 4, fontSize: 14 }}>
          Here's your practice snapshot for {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        <StatCard
          icon={<Users size={18} />}
          iconColor="var(--color-chiropractic)"
          label="Active Patients"
          value="26"
          sub="+2 this month"
          sparkData={[22,23,23,24,24,25,26].map((v,i)=>({i,v}))}
          sparkColor="var(--color-chiropractic)"
        />
        <StatCard
          icon={<Moon size={18} />}
          iconColor="var(--color-rest)"
          label="Avg Sleep"
          value="7.1h"
          sub="↑ 0.3h from last week"
          sparkData={sleepSparkline}
          sparkColor="var(--color-rest)"
        />
        <StatCard
          icon={<Zap size={18} />}
          iconColor="var(--color-exercise)"
          label="Avg Active Time"
          value="29 min"
          sub="Goal: 30 min/day"
          sparkData={activitySparkline}
          sparkColor="var(--color-exercise)"
        />
        <StatCard
          icon={<Star size={18} />}
          iconColor="var(--color-attitude)"
          label="Avg REACH Score"
          value="74"
          sub="↑ 3 pts from last week"
          sparkData={reachSparkline}
          sparkColor="var(--color-attitude)"
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20 }}>
        {/* Engagement Chart */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <h2>REACH Engagement</h2>
              <p className="text-muted" style={{ marginTop: 2 }}>Patients logging per day — last 7 days</p>
            </div>
            <div style={{
              background: 'var(--color-chiropractic)',
              color: '#fff',
              borderRadius: 20,
              padding: '4px 12px',
              fontSize: 12,
              fontWeight: 700,
            }}>{avgEngagement}/26 avg</div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={engagementData} barSize={28}>
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 30]} tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<EngagementTooltip />} cursor={{ fill: 'var(--color-bg)' }} />
              <Bar dataKey="logged" fill="var(--color-chiropractic)" radius={[6, 6, 0, 0]} opacity={0.85} />
              <Bar dataKey="total"  fill="var(--color-border)"       radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Alerts */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <AlertCircle size={18} color="var(--color-danger)" />
            <h2>Health Alerts</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {ALERTS.map((a) => (
              <div key={a.name} style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                padding: '10px 12px',
                borderRadius: 10,
                background: a.severity === 'danger' ? '#FF3B3008' : '#FF950008',
                border: `1px solid ${a.severity === 'danger' ? '#FF3B3025' : '#FF950025'}`,
              }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13 }}>{a.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>{a.issue}</div>
                </div>
                <span className={`badge badge-${a.severity}`} style={{ flexShrink: 0, marginLeft: 8 }}>
                  {a.severity === 'danger' ? 'Critical' : 'Warn'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
