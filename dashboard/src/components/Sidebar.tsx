import React from 'react'
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, Brain, MessageSquare } from 'lucide-react'

const NAV = [
  { to: '/',           icon: LayoutDashboard, label: 'Overview'    },
  { to: '/patients',   icon: Users,           label: 'Patients'    },
  { to: '/intel',      icon: Brain,           label: 'Health Intel' },
  { to: '/messages',   icon: MessageSquare,   label: 'Messages'    },
]

export default function Sidebar() {
  return (
    <aside style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: 'var(--sidebar-w)',
      height: '100vh',
      background: 'var(--color-surface)',
      borderRight: '1.5px solid var(--color-border)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{
        padding: '24px 20px 20px',
        borderBottom: '1px solid var(--color-border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'linear-gradient(135deg, #6A9E6E, #5B82B0)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 900,
            fontSize: 15,
            letterSpacing: 1,
          }}>R</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--color-text-primary)', lineHeight: 1.1 }}>REACH</div>
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 500 }}>Practice Dashboard</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {NAV.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 10,
              textDecoration: 'none',
              fontSize: 14,
              fontWeight: 600,
              color: isActive ? 'var(--color-chiropractic)' : 'var(--color-text-secondary)',
              background: isActive ? '#6A9E6E18' : 'transparent',
              transition: 'all 0.15s',
            })}
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid var(--color-border)',
        fontSize: 12,
        color: 'var(--color-text-muted)',
      }}>
        <div style={{ fontWeight: 700, color: 'var(--color-text-secondary)', marginBottom: 2 }}>Thiesing Chiropractic</div>
        <div>REACH v0.1.0</div>
      </div>
    </aside>
  )
}
