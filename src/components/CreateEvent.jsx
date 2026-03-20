import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp, formatDate } from '../context/AppContext.jsx'

const EMOJIS = ['🎉','🏊','🔥','🌅','🎊','🌇','🎈','🎸','🏖️','🍕','🎮','⭐','🏆','🎭','🌴']

export default function CreateEvent() {
  const { events, createEvent, uploadEventPhoto, profile } = useApp()
  const navigate = useNavigate()
  const fileRef = useRef()

  const [title,       setTitle]       = useState('')
  const [emoji,       setEmoji]       = useState('🎉')
  const [coverFile,   setCoverFile]   = useState(null)
  const [coverPreview,setCoverPreview]= useState(null)
  const [date,        setDate]        = useState('')
  const [time,        setTime]        = useState('19:00')
  const [desc,        setDesc]        = useState('')
  const [theme,       setTheme]       = useState('')
  const [location,    setLocation]    = useState('')
  const [privacy,     setPrivacy]     = useState('pub')
  const [errors,      setErrors]      = useState({})
  const [loading,     setLoading]     = useState(false)
  const [done,        setDone]        = useState(false)

  const conflictCount = date ? events.filter(e => e.date === date).length : 0

  function handlePhoto(e) {
    const file = e.target.files[0]
    if (!file) return
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  function validate() {
    const e = {}
    if (!title.trim()) e.title = 'Party name is required.'
    if (!date)         e.date  = 'Date is required.'
    if (!time)         e.time  = 'Time is required.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit() {
    if (!validate()) return
    setLoading(true)
    try {
      let cover_url = null
      if (coverFile) cover_url = await uploadEventPhoto(coverFile)
      await createEvent({ title:title.trim(), emoji, cover_url, date, time, description:desc.trim(), theme:theme.trim(), location:location.trim(), privacy })
      setDone(true)
      setTimeout(() => navigate('/events'), 1800)
    } catch (err) {
      setErrors({ submit: err.message })
      setLoading(false)
    }
  }

  if (done) {
    return (
      <div className="page fade-in" style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:400 }}>
        <div className="text-center">
          <div style={{ fontSize:56, marginBottom:16 }}>🎉</div>
          <h2 className="h2 mb-8">Party's live!</h2>
          <p className="muted">Taking you to events…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page fade-in">
      <div className="flex items-center justify-between mb-20">
        <div>
          <h1 className="h1">New Party</h1>
          <p className="muted mt-4" style={{ fontSize:13 }}>Hosting at {profile?.school_name}</p>
        </div>
      </div>

      <div className="card card-glow mb-16">
        {/* Cover photo */}
        <div className="form-field">
          <label className="form-label">Party photo <span style={{ color:'var(--tx3)' }}>(optional)</span></label>
          {coverPreview ? (
            <div style={{ position:'relative' }}>
              <img src={coverPreview} alt="cover" className="upload-preview" />
              <button className="btn btn-sm btn-outline" style={{ position:'absolute', top:8, right:8 }} onClick={() => { setCoverFile(null); setCoverPreview(null) }}>Remove</button>
            </div>
          ) : (
            <div className="upload-area" onClick={() => fileRef.current.click()}>
              <div style={{ fontSize:32, marginBottom:8 }}>📸</div>
              <div style={{ fontSize:14, color:'var(--tx2)' }}>Tap to upload a party photo</div>
              <div style={{ fontSize:12, color:'var(--tx3)', marginTop:4 }}>JPG or PNG · Shows on the event card</div>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handlePhoto} />
        </div>

        {/* Emoji */}
        <div className="form-field">
          <label className="form-label">Emoji</label>
          <div className="flex flex-wrap gap-8">
            {EMOJIS.map(e => (
              <button key={e} onClick={() => setEmoji(e)} style={{ fontSize:22, width:42, height:42, borderRadius:10, background:emoji===e?'var(--glow)':'var(--sf2)', border:`1.5px solid ${emoji===e?'var(--a)':'var(--br)'}`, transition:'all 0.18s' }}>
                {e}
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div className="form-field">
          <label className="form-label">Party name *</label>
          <input className={`form-input${errors.title?' error':''}`} type="text" placeholder="e.g. Jake's Grad Bash 2025" value={title} onChange={e => { setTitle(e.target.value); setErrors(p=>({...p,title:''})) }} />
          {errors.title && <div className="form-error">{errors.title}</div>}
        </div>

        {/* Theme */}
        <div className="form-field">
          <label className="form-label">Vibe / Theme <span style={{ color:'var(--tx3)' }}>(optional)</span></label>
          <input className="form-input" type="text" placeholder="e.g. Tropical, Black & White, 2000s throwback…" value={theme} onChange={e => setTheme(e.target.value)} />
        </div>

        {/* Date + Time */}
        <div className="form-row">
          <div className="form-field">
            <label className="form-label">Date *</label>
            <input className={`form-input${errors.date?' error':''}`} type="date" value={date} min={new Date().toISOString().split('T')[0]} onChange={e => { setDate(e.target.value); setErrors(p=>({...p,date:''})) }} />
            {errors.date && <div className="form-error">{errors.date}</div>}
          </div>
          <div className="form-field">
            <label className="form-label">Time *</label>
            <input className={`form-input${errors.time?' error':''}`} type="time" value={time} onChange={e => { setTime(e.target.value); setErrors(p=>({...p,time:''})) }} />
            {errors.time && <div className="form-error">{errors.time}</div>}
          </div>
        </div>

        {conflictCount > 0 && (
          <div className={`alert ${conflictCount>=3?'alert-warn':'alert-info'} mb-14`}>
            <span>{conflictCount>=3?'⚠️':'ℹ️'}</span>
            <span><strong>{conflictCount} other {conflictCount===1?'party':'parties'}</strong> already on {formatDate(date)}.{conflictCount>=3?' Consider a different date for more attendance.':''}</span>
          </div>
        )}

        {/* Description */}
        <div className="form-field">
          <label className="form-label">Description <span style={{ color:'var(--tx3)' }}>(optional)</span></label>
          <textarea className="form-input" rows={3} placeholder="Tell everyone what to expect — food, music, dress code…" value={desc} onChange={e => setDesc(e.target.value)} />
        </div>

        {/* Location */}
        <div className="form-field">
          <label className="form-label">Address <span style={{ color:'var(--tx3)' }}>(optional)</span></label>
          <input className="form-input" type="text" placeholder="Address or venue name" value={location} onChange={e => setLocation(e.target.value)} />
          <p className="form-hint">🔒 Address hidden until you confirm someone's RSVP.</p>
        </div>

        {/* Privacy */}
        <div className="form-field" style={{ marginBottom:0 }}>
          <label className="form-label">Who can see this?</label>
          <div className="privacy-opts">
            {[
              { value:'pub',     icon:'🌐', label:'Public'       },
              { value:'friends', icon:'👥', label:'Friends only' },
              { value:'invite',  icon:'🔒', label:'Invite only'  },
            ].map(opt => (
              <div key={opt.value} className={`privacy-opt${privacy===opt.value?' selected':''}`} onClick={() => setPrivacy(opt.value)}>
                <div className="opt-icon">{opt.icon}</div>
                <div className="opt-label">{opt.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {errors.submit && <div className="alert alert-warn mb-12"><span>⚠️</span><span>{errors.submit}</span></div>}

      <div className="flex gap-10">
        <button className="btn btn-outline" onClick={() => navigate(-1)}>Cancel</button>
        <button className="btn btn-primary flex-1" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Creating…' : 'Create Party ✨'}
        </button>
      </div>
    </div>
  )
}
