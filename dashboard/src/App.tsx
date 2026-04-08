import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Overview from './pages/Overview'
import Patients from './pages/Patients'
import HealthIntel from './pages/HealthIntel'
import Messages from './pages/Messages'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <div className="page-body">
            <Routes>
              <Route path="/"         element={<Overview />} />
              <Route path="/patients" element={<Patients />} />
              <Route path="/intel"    element={<HealthIntel />} />
              <Route path="/messages" element={<Messages />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  )
}
