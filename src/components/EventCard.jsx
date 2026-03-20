import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp, formatTime, formatDate, privacyLabel, privacyBadgeClass } from '../context/AppContext.jsx'

export default function EventCard({ event, showRsvp = true }) {
  const { rsvps, setRsvp } = useApp()
  const navigate = useNavigate()
  const myRsvp = rsvps[event.id]

  async function handleRsvp(e, value) {
    e.stopPropagation()
    try { await setRsvp(event.id, value) } catch (_) {}
  }

  return (
    <div className="event-card" onClick={() => navigate(`/events/${event.id}`)}>
      {event.cover_url
        ? <img src={event.cover_url} alt={event.title} className="event-card-cover" />
        : <div className="event-card-cover-placeholder">{event.emoji || '🎉'}</div>
      }
      <div className="event-card-body">
        <div className="flex items-start justify-between gap-8">
          <div style={{ flex:1, minWidth:0 }}>
            <div className="h3" style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{event.title}</div>
            <div className="flex items-center gap-8 mt-4 flex-wrap caption">
              <span>by {event.host_name}</span>
              <span>·</span>
              <span>📅 {formatDate(event.date)}</span>
              <span>·</span>
              <span>🕐 {formatTime(event.time)}</span>
            </div>
          </div>
          <span className={`badge ${privacyBadgeClass(event.privacy)}`} style={{ flexShrink:0 }}>{privacyLabel(event.privacy)}</span>
        </div>
        {event.theme && <div style={{ marginTop:8, fontSize:12, color:'var(--a)', fontWeight:600 }}>🎨 {event.theme}</div>}
        {showRsvp && (
          <div className="flex items-center gap-8 mt-12" onClick={e => e.stopPropagation()}>
            {[
              { value:'going',     label:'✓ Going',    cls:'going'     },
              { value:'maybe',     label:'◑ Maybe',    cls:'maybe'     },
              { value:'not_going', label:"✗ Can't go", cls:'not-going' },
            ].map(({ value, label, cls }) => (
              <button key={value} className={`rsvp-pill${myRsvp===value?` ${cls}`:''}`} onClick={e => handleRsvp(e, value)}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
