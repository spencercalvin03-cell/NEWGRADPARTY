import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp, formatTime, formatDate, privacyLabel, privacyBadgeClass, avStyle } from '../context/AppContext.jsx'

export default function EventDetail() {
  const { id } = useParams()
  const { events, rsvps, setRsvp, authUser, getInviteLink } = useApp()
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)

  const event = events.find(e => e.id === id)
  const myRsvp = rsvps[id]
  const isOwner = event?.host_id === authUser?.id
  const isConfirmed = myRsvp === 'going' || isOwner

  if (!event) {
    return (
      <div className="page">
        <div className="empty-state">
          <div className="empty-icon">❓</div>
          <h3 className="h3">Event not found</h3>
          <button className="btn btn-outline mt-16" onClick={() => navigate('/events')}>← Back</button>
        </div>
      </div>
    )
  }

  async function handleRsvp(value) {
    try { await setRsvp(id, value) } catch (_) {}
  }

  function copyInvite() {
    navigator.clipboard?.writeText(getInviteLink(id))
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div className="page fade-in">
      <button className="btn btn-ghost btn-sm" style={{ marginBottom:16, paddingLeft:0 }} onClick={() => navigate(-1)}>← Back</button>

      <div className="card" style={{ padding:0, overflow:'hidden', marginBottom:16 }}>
        {event.cover_url
          ? <img src={event.cover_url} alt={event.title} style={{ width:'100%', height:220, objectFit:'cover', display:'block' }} />
          : <div style={{ height:180, display:'flex', alignItems:'center', justifyContent:'center', fontSize:80, background:'linear-gradient(135deg,var(--sf2),var(--sf3))' }}>{event.emoji||'🎉'}</div>
        }
        <div style={{ padding:'20px 20px 16px' }}>
          <h1 className="h1" style={{ marginBottom:8 }}>{event.title}</h1>
          <div className="flex items-center gap-10 flex-wrap" style={{ fontSize:14, color:'var(--tx2)' }}>
            <span>📅 {formatDate(event.date)}</span>
            <span>🕐 {formatTime(event.time)}</span>
            <span className={`badge ${privacyBadgeClass(event.privacy)}`}>{privacyLabel(event.privacy)}</span>
          </div>
          {event.theme && <div style={{ marginTop:8, fontSize:13, color:'var(--a)', fontWeight:600 }}>🎨 {event.theme}</div>}
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', borderTop:'1px solid var(--br)' }}>
          {[
            { label:'Host',   value:event.host_name  },
            { label:'School', value:event.school_name },
          ].map(({ label, value }) => (
            <div key={label} style={{ padding:'12px 18px', borderRight:'1px solid var(--br)' }}>
              <div style={{ fontSize:10, fontWeight:700, color:'var(--tx3)', marginBottom:3, fontFamily:'var(--fd)', textTransform:'uppercase', letterSpacing:'0.06em' }}>{label}</div>
              <div style={{ fontSize:14, fontWeight:600, color:'var(--tx)' }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      {event.description && (
        <div className="card mb-12">
          <div className="form-label mb-8">About this party</div>
          <p style={{ fontSize:14, color:'var(--tx2)', lineHeight:1.7 }}>{event.description}</p>
        </div>
      )}

      <div className="card mb-12">
        <div className="form-label mb-8">📍 Location</div>
        {isConfirmed && event.location && !event.location.toLowerCase().includes('revealed') ? (
          <p style={{ fontSize:14, color:'var(--tx2)' }}>{event.location}</p>
        ) : (
          <div className="alert alert-info">
            <span>🔒</span>
            <span>Address revealed once the host confirms your RSVP.</span>
          </div>
        )}
      </div>

      {!isOwner && (
        <div className="card mb-12">
          <div className="form-label mb-10">Your RSVP</div>
          <div className="flex gap-8 flex-wrap">
            {[
              { value:'going',     label:'✓ Going',    cls:'going'     },
              { value:'maybe',     label:'◑ Maybe',    cls:'maybe'     },
              { value:'not_going', label:"✗ Can't go", cls:'not-going' },
            ].map(({ value, label, cls }) => (
              <button key={value} className={`rsvp-pill${myRsvp===value?` ${cls}`:''}`} onClick={() => handleRsvp(value)}>{label}</button>
            ))}
          </div>
          {myRsvp && (
            <p className="form-hint mt-8">
              {myRsvp==='going' && "🎉 You're going! The host will confirm and share the address."}
              {myRsvp==='maybe' && '⏳ Marked as maybe.'}
              {myRsvp==='not_going' && "😢 You're not going."}
              {' '}Click again to undo.
            </p>
          )}
        </div>
      )}

      {isOwner && (
        <div className="alert alert-info mb-12">
          <span>🎯</span><span>This is your party. Share the invite link so friends can find it!</span>
        </div>
      )}

      <div className="invite-card mb-12">
        <div style={{ fontSize:11, fontWeight:700, color:'var(--tx3)', letterSpacing:'0.07em', fontFamily:'var(--fd)', textTransform:'uppercase', marginBottom:6 }}>
          🔗 Invite link
        </div>
        <div className="invite-link">{getInviteLink(id)}</div>
        <p style={{ fontSize:12, color:'var(--tx2)', marginBottom:12 }}>
          Share this link with friends to invite them directly.
        </p>
        <button className="btn btn-primary btn-sm" onClick={copyInvite}>
          {copied ? '✓ Copied!' : 'Copy invite link'}
        </button>
      </div>
    </div>
  )
}
