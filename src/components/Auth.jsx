import React, { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'

export default function Auth() {
  const { signIn, signUp } = useApp()
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setSuccess(''); setLoading(true)
    try {
      if (mode === 'signup') {
        await signUp(email, password)
        setSuccess('Check your email for a confirmation link, then sign in.')
      } else {
        await signIn(email, password)
      }
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'40px 20px', background:'var(--bg)' }}>
      <div style={{ width:'100%', maxWidth:420 }}>
        <div style={{ textAlign:'center', marginBottom:36 }}>
          <div style={{ fontSize:52, marginBottom:12 }}>🎓</div>
          <div style={{ fontFamily:'var(--fd)', fontSize:42, fontWeight:800, background:'linear-gradient(135deg,var(--a),var(--pink))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
            GradParty
          </div>
          <p style={{ color:'var(--tx2)', fontSize:15, lineHeight:1.7, marginTop:8 }}>
            Find and share graduation parties<br />with your whole school.
          </p>
        </div>

        <div className="card card-glow" style={{ marginBottom:16 }}>
          <h2 className="h2" style={{ marginBottom:4 }}>{mode === 'signin' ? 'Welcome back' : 'Create account'}</h2>
          <p className="muted" style={{ fontSize:13, marginBottom:20 }}>
            {mode === 'signin' ? "Sign in to see what's happening." : 'Use any email — no school email needed.'}
          </p>
          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
            </div>
            <div className="form-field" style={{ marginBottom:20 }}>
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'} value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
            </div>
            {error   && <div className="alert alert-warn" style={{ marginBottom:12 }}><span>⚠️</span><span>{error}</span></div>}
            {success && <div className="alert alert-success" style={{ marginBottom:12 }}><span>✅</span><span>{success}</span></div>}
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Please wait…' : mode === 'signin' ? 'Sign in →' : 'Create account →'}
            </button>
          </form>
        </div>

        <p style={{ textAlign:'center', fontSize:14, color:'var(--tx2)' }}>
          {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
          <button className="btn-ghost" style={{ color:'var(--a)', fontWeight:600, padding:'0 2px' }}
            onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setSuccess('') }}>
            {mode === 'signin' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  )
}
