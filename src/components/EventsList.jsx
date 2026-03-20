import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp, formatDate } from '../context/AppContext.jsx'
import EventCard from './EventCard.jsx'

export default function EventsList() {
  const { events, rsvps, loading, profile } = useApp()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    let evs = [...events]
    if (filter === 'going')    evs = evs.filter(e => rsvps[e.id] === 'going')
    if (filter === 'upcoming') evs = evs.filter(e => e.date >= new Date().toISOString().split('T')[0])
    if (search.trim()) {
      const q = search.toLowerCase()
      evs = evs.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.host_name?.toLowerCase().includes(q) ||
        e.description?.toLowerCase().includes(q) ||
        e.theme?.toLowerCase().includes(q)
      )
    }
    return evs.sort((a, b) => a.date.localeCompare(b.date))
  }, [events, rsvps, filter, search])

  const grouped = useMemo(() => {
    const map = {}
    filtered.forEach(ev => { if (!map[ev.date]) map[ev.date] = []; map[ev.date].push(ev) })
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b))
  }, [filtered])

  return (
    <div className="page fade-in">
      <div className="flex items-center justify-between mb-16">
        <div>
          <h1 className="h1">Events</h1>
          <p className="muted mt-4" style={{ fontSize:13 }}>
            {profile?.school_name} · Class of {profile?.grad_year}
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => navigate('/create')}>+ New Party</button>
      </div>

      <div style={{ position:'relative', marginBottom:12 }}>
        <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', opacity:0.4, fontSize:16, pointerEvents:'none' }}>🔍</span>
        <input className="form-input" style={{ paddingLeft:36 }} type="text" placeholder="Search parties…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="chips" style={{ marginBottom:16 }}>
        {[['all','All'],['going','Going'],['upcoming','Upcoming']].map(([id, label]) => (
          <button key={id} className={`chip${filter===id?' on':''}`} onClick={() => setFilter(id)}>{label}</button>
        ))}
      </div>

      {loading && <div style={{ textAlign:'center', padding:'40px 0', color:'var(--tx3)' }}>Loading…</div>}

      {!loading && grouped.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🎈</div>
          <h3 className="h3">No parties yet</h3>
          <p>{filter === 'going' ? "You haven't RSVPed to anything yet." : "Be the first to host one!"}</p>
          <button className="btn btn-primary mt-16" onClick={() => navigate('/create')}>Create a party →</button>
        </div>
      )}

      {grouped.map(([date, evs]) => (
        <div key={date}>
          <div className="section-header"><h3 className="h3">{formatDate(date)}</h3></div>
          <div className="flex-col gap-10">
            {evs.map(ev => <EventCard key={ev.id} event={ev} />)}
          </div>
        </div>
      ))}
    </div>
  )
}
