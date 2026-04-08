import React from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  ScatterChart, Scatter, CartesianGrid, Label,
} from 'recharts'
import { TrendingUp, Moon, Activity, Lightbulb } from 'lucide-react'

// ─── Mock data ────────────────────────────────────────────────────────────────

// Sleep distribution buckets (hours)
const sleepDist = [
  { label: '<5h',    count: 2, color: 'var(--color-danger)'  },
  { label: '5–6h',   count: 5, color: 'var(--color-warning)' },
  { label: '6–7h',   count: 8, color: 'var(--color-exercise)'},
  { label: '7–8h',   count: 7, color: 'var(--color-rest)'    },
  { label: '8–9h',   count: 3, color: 'var(--color-success)' },
  { label: '>9h',    count: 1, color: 'var(--color-text-muted)'},
]

// Sleep vs body feel scatter (sleep_hours, body_feel, name)
const sleepVsFeel = [
  { x: 4.8, y: 1, name: 'P1' }, { x: 5.1, y: 2, name: 'P2' },
  { x: 5.5, y: 2, name: 'P3' }, { x: 5.8, y: 3, name: 'P4' },
  { x: 6.0, y: 2, name: 'P5' }, { x: 6.2, y: 3, name: 'P6' },
  { x: 6.5, y: 3, name: 'P7' }, { x: 6.8, y: 4, name: 'P8' },
  { x: 7.0, y: 4, name: 'P9' }, { x: 7.2, y: 4, name: 'P10'},
  { x: 7.4, y: 4, name: 'P11'}, { x: 7.5, y: 5, name: 'P12'},
  { x: 7.8, y: 4, name: 'P13'}, { x: 8.0, y: 5, name: 'P14'},
  { x: 8.1, y: 5, name: 'P15'}, { x: 8.3, y: 5, name: 'P16'},
]

// Weekly REACH trend by pillar
const pillarTrend = [
  { week: 'Wk 1', Rest: 71, Exercise: 62, Attitude: 58, Chiro: 74, Diet: 65 },
  { week: 'Wk 2', Rest: 73, Exercise: 65, Attitude: 60, Chiro: 76, Diet: 67 },
  { week: 'Wk 3', Rest: 70, Exercise: 68, Attitude: 63, Chiro: 75, Diet: 64 },
  { week: 'Wk 4', Rest: 75, Exercise: 72, Attitude: 66, Chiro: 78, Diet: 70 },
]

const INSIGHTS = [
  {
    icon: <Moon size={16} />,
    color: 'var(--color-rest)',
    title: 'Sleep is the top REACH lever',
    body: 'Patients averaging 7+ hours sleep score 22 pts higher on REACH than those under 6 hours. Prioritize sleep coaching for at-risk group.',
  },
  {
    icon: <Activity size={16} />,
    color: 'var(--color-exercise)',
    title: 'Activity gap on weekends',
    body: 'Active minutes drop 34% on Sat–Sun across your panel. Consider recommending weekend movement habits or family activity.',
  },
  {
    icon: <TrendingUp size={16} />,
    color: 'var(--color-chiropractic)',
    title: 'Body feel improving post-visit',
    body: 'Average body feel rises 0.8 pts in the 3 days following an adjustment. Reinforces value of consistent visit cadence.',
  },
  {
    icon: <Lightbulb size={16} />,
    color: 'var(--color-attitude)',
    title: 'Attitude pillar lowest overall',
    body: 'Only 48% of patients completed attitude check-in this week. Brief in-app mindfulness prompts may improve engagement.',
  },
]

// ─── Custom tooltip for scatter ───────────────────────────────────────────────

function ScatterTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  const { x, y } = payload[0]?.payload ?? {}
  return (
    <div style={{
      background: 'var(--color-surface)', border: '1px solid var(--color-border)',
      borderRadius: 10, padding: '8px 12px', fontSize: 13,
    }}>
      <div><strong>Sleep:</strong> {x}h</div>
      <div><strong>Body Feel:</strong> {y}/5</div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function HealthIntel() {
  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1>Health Intel</h1>
        <p className="text-secondary" style={{ marginTop: 4, fontSize: 14 }}>
          Aggregated insights across your patient panel — last 30 days
        </p>
      </div>

      {/* Top row: sleep dist + scatter */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

        {/* Sleep distribution */}
        <div className="card">
          <h2 style={{ marginBottom: 4 }}>Sleep Distribution</h2>
          <p className="text-muted" style={{ marginBottom: 20 }}>Patients by nightly sleep hours</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={sleepDist} barSize={36}>
              <XAxis dataKey="label" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                formatter={(v: number) => [`${v} patients`, 'Count']}
                cursor={{ fill: 'var(--color-bg)' }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {sleepDist.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
            {sleepDist.map(d => (
              <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: d.color }} />
                {d.label}: {d.count}
              </div>
            ))}
          </div>
        </div>

        {/* Sleep vs body feel scatter */}
        <div className="card">
          <h2 style={{ marginBottom: 4 }}>Sleep vs Body Feel</h2>
          <p className="text-muted" style={{ marginBottom: 20 }}>Correlation across your panel (r = 0.81)</p>
          <ResponsiveContainer width="100%" height={220}>
            <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
              <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" />
              <XAxis
                type="number" dataKey="x" domain={[4, 9]}
                tick={{ fontSize: 11 }} axisLine={false} tickLine={false}
                label={{ value: 'Sleep (hrs)', position: 'insideBottom', offset: -10, fontSize: 12, fill: 'var(--color-text-secondary)' }}
              />
              <YAxis
                type="number" dataKey="y" domain={[0, 6]}
                tick={{ fontSize: 11 }} axisLine={false} tickLine={false}
                label={{ value: 'Body Feel', angle: -90, position: 'insideLeft', offset: 10, fontSize: 12, fill: 'var(--color-text-secondary)' }}
              />
              <Tooltip content={<ScatterTooltip />} />
              <Scatter data={sleepVsFeel} fill="var(--color-rest)" opacity={0.75} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row: pillar trend + insights */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20 }}>

        {/* Pillar trends */}
        <div className="card">
          <h2 style={{ marginBottom: 4 }}>REACH Pillar Trends</h2>
          <p className="text-muted" style={{ marginBottom: 20 }}>Practice-wide average scores by pillar — 4 weeks</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={pillarTrend} barSize={14}>
              <XAxis dataKey="week" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: 'var(--color-bg)' }} />
              {[
                ['Rest',     'var(--color-rest)'         ],
                ['Exercise', 'var(--color-exercise)'     ],
                ['Attitude', 'var(--color-attitude)'     ],
                ['Chiro',    'var(--color-chiropractic)' ],
                ['Diet',     'var(--color-diet)'         ],
              ].map(([key, color]) => (
                <Bar key={key} dataKey={key} fill={color} radius={[3, 3, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
          {/* Legend */}
          <div style={{ display: 'flex', gap: 14, marginTop: 12, flexWrap: 'wrap' }}>
            {[
              ['Rest',     'var(--color-rest)'         ],
              ['Exercise', 'var(--color-exercise)'     ],
              ['Attitude', 'var(--color-attitude)'     ],
              ['Chiro',    'var(--color-chiropractic)' ],
              ['Diet',     'var(--color-diet)'         ],
            ].map(([label, color]) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--color-text-secondary)' }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Insights */}
        <div className="card">
          <h2 style={{ marginBottom: 16 }}>Top Insights</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {INSIGHTS.map((ins, i) => (
              <div key={i} style={{
                display: 'flex', gap: 12,
                padding: '12px 14px',
                borderRadius: 12,
                background: 'var(--color-bg)',
                border: '1px solid var(--color-border)',
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                  background: `${ins.color}20`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: ins.color,
                }}>{ins.icon}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 3 }}>{ins.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>{ins.body}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
