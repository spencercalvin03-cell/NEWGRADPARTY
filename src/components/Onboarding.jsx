import React, { useState, useEffect } from 'react'
import { useApp, US_STATES } from '../context/AppContext.jsx'

const GRAD_YEARS = [2025, 2026, 2027, 2028]

export default function Onboarding() {
  const { createProfile, signOut, getCountiesForState, getSchoolsForCounty } = useApp()

  const [step,       setStep]       = useState(0)
  const [name,       setName]       = useState('')
  const [gradYear,   setGradYear]   = useState(2025)
  const [stateAbbr,  setStateAbbr]  = useState('')
  const [counties,   setCounties]   = useState([])
  const [county,     setCounty]     = useState('')
  const [schools,    setSchools]    = useState([])
  const [schoolId,   setSchoolId]   = useState('')
  const [schoolName, setSchoolName] = useState('')
  const [loadingC,   setLoadingC]   = useState(false)
  const [loadingS,   setLoadingS]   = useState(false)
  const [search,     setSearch]     = useState('')
  const [loading,    setLoading]    = useState(false)
  const [errors,     setErrors]     = useState({})

  // Load counties when state changes
  useEffect(() => {
    if (!stateAbbr) return
    setLoadingC(true)
    setCounty(''); setSchools([]); setSchoolId(''); setSchoolName('')
    getCountiesForState(stateAbbr).then(data => { setCounties(data); setLoadingC(false) })
  }, [stateAbbr])

  // Load schools when county changes
  useEffect(() => {
    if (!stateAbbr || !county) return
    setLoadingS(true)
    setSchoolId(''); setSchoolName('')
    getSchoolsForCounty(stateAbbr, county).then(data => { setSchools(data); setLoadingS(false) })
  }, [county])

  const filteredSchools = schools.filter(s =>
    !search.trim() || s.name.toLowerCase().includes(search.toLowerCase())
  )

  function next(validate) {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setErrors({}); setStep(s => s + 1)
  }

  async function handleFinish() {
    setLoading(true)
    try {
      await createProfile({ name, school_id: schoolId, school_name: schoolName, county, state_abbr: stateAbbr, grad_year: gradYear })
    } catch (err) {
      setErrors({ submit: err.message })
      setLoading(false)
    }
  }

  const stepLabels = ['Your info', 'Your state', 'Your county', 'Your school', "You're in!"]

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', padding: '32px 20px', background: 'var(--bg)' }}>
      <div style={{ width: '100%', maxWidth: 480 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontFamily: 'var(--fd)', fontSize: 36, fontWeight: 800, background: 'linear-gradient(135deg,var(--a),var(--pink))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            GradParty
          </div>
        </div>

        {/* Step bar */}
        <div style={{ display: 'flex', gap: 5, marginBottom: 24 }}>
          {stepLabels.map((label, i) => (
            <div key={i} style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ height: 3, borderRadius: 2, background: i <= step ? 'var(--a)' : 'var(--sf2)', marginBottom: 4, transition: 'background 0.3s' }} />
              <span style={{ fontSize: 9, color: i <= step ? 'var(--a)' : 'var(--tx3)', fontWeight: 700 }}>{label}</span>
            </div>
          ))}
        </div>

        {/* ── Step 0: name + year ── */}
        {step === 0 && (
          <div className="fade-in">
            <div className="card card-glow" style={{ marginBottom: 14 }}>
              <h2 className="h2" style={{ marginBottom: 6 }}>What's your name?</h2>
              <p className="muted" style={{ fontSize: 13, marginBottom: 18 }}>Your classmates will see this.</p>
              <div className="form-field">
                <label className="form-label">Full name</label>
                <input className={`form-input${errors.name ? ' error' : ''}`} type="text" placeholder="e.g. Jordan Smith" value={name} onChange={e => { setName(e.target.value); setErrors({}) }} autoFocus />
                {errors.name && <div className="form-error">{errors.name}</div>}
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label className="form-label">Graduation year</label>
                <select className="form-input" value={gradYear} onChange={e => setGradYear(Number(e.target.value))}>
                  {GRAD_YEARS.map(y => <option key={y} value={y}>Class of {y}</option>)}
                </select>
              </div>
            </div>
            <button className="btn btn-primary btn-full" onClick={() => next(() => (!name.trim() ? { name: 'Your name is required.' } : {}))}>
              Continue →
            </button>
          </div>
        )}

        {/* ── Step 1: state ── */}
        {step === 1 && (
          <div className="fade-in">
            <div className="card card-glow" style={{ marginBottom: 14 }}>
              <h2 className="h2" style={{ marginBottom: 6 }}>What state are you in?</h2>
              <p className="muted" style={{ fontSize: 13, marginBottom: 18 }}>We'll find your local schools.</p>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label className="form-label">State</label>
                <select className="form-input" value={stateAbbr} onChange={e => { setStateAbbr(e.target.value); setErrors({}) }}>
                  <option value="">Select your state…</option>
                  {US_STATES.map(s => <option key={s.abbr} value={s.abbr}>{s.name}</option>)}
                </select>
                {errors.state && <div className="form-error">{errors.state}</div>}
              </div>
            </div>
            <div className="flex gap-10">
              <button className="btn btn-outline" onClick={() => setStep(0)}>← Back</button>
              <button className="btn btn-primary flex-1" onClick={() => next(() => (!stateAbbr ? { state: 'Please select your state.' } : {}))}>
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 2: county ── */}
        {step === 2 && (
          <div className="fade-in">
            <div className="card card-glow" style={{ marginBottom: 14 }}>
              <h2 className="h2" style={{ marginBottom: 6 }}>What county?</h2>
              <p className="muted" style={{ fontSize: 13, marginBottom: 18 }}>
                {US_STATES.find(s => s.abbr === stateAbbr)?.name}
              </p>
              {loadingC ? (
                <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--tx3)', fontSize: 13 }}>Loading counties…</div>
              ) : (
                <div style={{ maxHeight: 320, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {counties.map(c => (
                    <div
                      key={c}
                      className={`school-option${county === c ? ' selected' : ''}`}
                      onClick={() => { setCounty(c); setErrors({}) }}
                    >
                      <div style={{ flex: 1 }}>
                        <div className="h4">{c} County</div>
                      </div>
                      <div className="school-check">{county === c ? '✓' : ''}</div>
                    </div>
                  ))}
                </div>
              )}
              {errors.county && <div className="form-error mt-8">{errors.county}</div>}
            </div>
            <div className="flex gap-10">
              <button className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
              <button className="btn btn-primary flex-1" onClick={() => next(() => (!county ? { county: 'Please select your county.' } : {}))}>
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: school ── */}
        {step === 3 && (
          <div className="fade-in">
            <div className="card card-glow" style={{ marginBottom: 14 }}>
              <h2 className="h2" style={{ marginBottom: 6 }}>Pick your school</h2>
              <p className="muted" style={{ fontSize: 13, marginBottom: 14 }}>
                {county} County, {stateAbbr}
              </p>
              <div style={{ position: 'relative', marginBottom: 12 }}>
                <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', opacity: 0.4, fontSize: 14, pointerEvents: 'none' }}>🔍</span>
                <input className="form-input" style={{ paddingLeft: 34 }} type="text" placeholder="Search schools…" value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              {loadingS ? (
                <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--tx3)', fontSize: 13 }}>Loading schools…</div>
              ) : (
                <div style={{ maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {filteredSchools.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--tx3)', fontSize: 13 }}>No schools found. Try a different search.</div>
                  )}
                  {filteredSchools.map(s => (
                    <div
                      key={s.id}
                      className={`school-option${schoolId === s.id ? ' selected' : ''}`}
                      onClick={() => { setSchoolId(s.id); setSchoolName(s.name); setErrors({}) }}
                    >
                      <div style={{ flex: 1 }}>
                        <div className="h4">{s.name}</div>
                        <div className="caption mt-4">{s.city}</div>
                      </div>
                      <div className="school-check">{schoolId === s.id ? '✓' : ''}</div>
                    </div>
                  ))}
                </div>
              )}
              {errors.school && <div className="form-error mt-8">{errors.school}</div>}
            </div>
            <div className="flex gap-10">
              <button className="btn btn-outline" onClick={() => setStep(2)}>← Back</button>
              <button className="btn btn-primary flex-1" onClick={() => next(() => (!schoolId ? { school: 'Please select your school.' } : {}))}>
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* ── Step 4: done ── */}
        {step === 4 && (
          <div className="fade-in">
            <div className="card card-glow text-center" style={{ marginBottom: 14, padding: 36 }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>🎉</div>
              <h2 className="h2" style={{ marginBottom: 8 }}>You're in, {name.split(' ')[0]}!</h2>
              <p className="muted" style={{ fontSize: 14, lineHeight: 1.7 }}>
                Welcome to GradParty.<br />
                You've joined <strong style={{ color: 'var(--tx)' }}>{schoolName}</strong><br />
                Class of {gradYear} · {county} County, {stateAbbr}
              </p>
            </div>
            {errors.submit && <div className="alert alert-warn" style={{ marginBottom: 12 }}><span>⚠️</span><span>{errors.submit}</span></div>}
            <button className="btn btn-primary btn-full" onClick={handleFinish} disabled={loading}>
              {loading ? 'Setting up your account…' : "Let's go →"}
            </button>
          </div>
        )}

        <p style={{ textAlign: 'center', marginTop: 18, fontSize: 12, color: 'var(--tx3)' }}>
          Wrong account?{' '}
          <button className="btn-ghost" style={{ color: 'var(--tx3)', textDecoration: 'underline', padding: 0, fontSize: 12 }} onClick={signOut}>
            Sign out
          </button>
        </p>
      </div>
    </div>
  )
}
