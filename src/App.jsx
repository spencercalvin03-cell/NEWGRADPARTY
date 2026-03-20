import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext.jsx'
import Auth from './components/Auth.jsx'
import Onboarding from './components/Onboarding.jsx'
import Navbar from './components/Navbar.jsx'
import EventsList from './components/EventsList.jsx'
import EventDetail from './components/EventDetail.jsx'
import CreateEvent from './components/CreateEvent.jsx'
import Calendar from './components/Calendar.jsx'
import Profile from './components/Profile.jsx'
import './index.css'

function AppRoutes() {
  const { authUser, authLoading, profile } = useApp()

  if (authLoading) {
    return (
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', flexDirection:'column', gap:12 }}>
        <div style={{ fontSize:36 }}>🎓</div>
        <div style={{ color:'var(--tx3)', fontSize:14 }}>Loading GradParty…</div>
      </div>
    )
  }

  if (!authUser) return <Routes><Route path="*" element={<Auth />} /></Routes>
  if (!profile)  return <Routes><Route path="*" element={<Onboarding />} /></Routes>

  return (
    <div className="app">
      <Navbar />
      <Routes>
        <Route path="/"           element={<Navigate to="/events" replace />} />
        <Route path="/events"     element={<EventsList />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/invite/:id" element={<EventDetail />} />
        <Route path="/calendar"   element={<Calendar />} />
        <Route path="/create"     element={<CreateEvent />} />
        <Route path="/profile"    element={<Profile />} />
        <Route path="*"           element={<Navigate to="/events" replace />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  )
}
