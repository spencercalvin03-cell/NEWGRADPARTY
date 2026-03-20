import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../supabaseClient.js'

export const US_STATES = [
  { abbr: 'AL', name: 'Alabama' }, { abbr: 'AK', name: 'Alaska' },
  { abbr: 'AZ', name: 'Arizona' }, { abbr: 'AR', name: 'Arkansas' },
  { abbr: 'CA', name: 'California' }, { abbr: 'CO', name: 'Colorado' },
  { abbr: 'CT', name: 'Connecticut' }, { abbr: 'DE', name: 'Delaware' },
  { abbr: 'FL', name: 'Florida' }, { abbr: 'GA', name: 'Georgia' },
  { abbr: 'HI', name: 'Hawaii' }, { abbr: 'ID', name: 'Idaho' },
  { abbr: 'IL', name: 'Illinois' }, { abbr: 'IN', name: 'Indiana' },
  { abbr: 'IA', name: 'Iowa' }, { abbr: 'KS', name: 'Kansas' },
  { abbr: 'KY', name: 'Kentucky' }, { abbr: 'LA', name: 'Louisiana' },
  { abbr: 'ME', name: 'Maine' }, { abbr: 'MD', name: 'Maryland' },
  { abbr: 'MA', name: 'Massachusetts' }, { abbr: 'MI', name: 'Michigan' },
  { abbr: 'MN', name: 'Minnesota' }, { abbr: 'MS', name: 'Mississippi' },
  { abbr: 'MO', name: 'Missouri' }, { abbr: 'MT', name: 'Montana' },
  { abbr: 'NE', name: 'Nebraska' }, { abbr: 'NV', name: 'Nevada' },
  { abbr: 'NH', name: 'New Hampshire' }, { abbr: 'NJ', name: 'New Jersey' },
  { abbr: 'NM', name: 'New Mexico' }, { abbr: 'NY', name: 'New York' },
  { abbr: 'NC', name: 'North Carolina' }, { abbr: 'ND', name: 'North Dakota' },
  { abbr: 'OH', name: 'Ohio' }, { abbr: 'OK', name: 'Oklahoma' },
  { abbr: 'OR', name: 'Oregon' }, { abbr: 'PA', name: 'Pennsylvania' },
  { abbr: 'RI', name: 'Rhode Island' }, { abbr: 'SC', name: 'South Carolina' },
  { abbr: 'SD', name: 'South Dakota' }, { abbr: 'TN', name: 'Tennessee' },
  { abbr: 'TX', name: 'Texas' }, { abbr: 'UT', name: 'Utah' },
  { abbr: 'VT', name: 'Vermont' }, { abbr: 'VA', name: 'Virginia' },
  { abbr: 'WA', name: 'Washington' }, { abbr: 'WV', name: 'West Virginia' },
  { abbr: 'WI', name: 'Wisconsin' }, { abbr: 'WY', name: 'Wyoming' },
]

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [authUser,    setAuthUser]    = useState(null)
  const [profile,     setProfile]     = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [events,      setEvents]      = useState([])
  const [rsvps,       setRsvps]       = useState({})
  const [loading,     setLoading]     = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setAuthUser(session?.user ?? null)
      if (session?.user) loadProfile(session.user.id)
      else setAuthLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setAuthUser(session?.user ?? null)
      if (session?.user) loadProfile(session.user.id)
      else { setProfile(null); setAuthLoading(false) }
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (profile) { loadEvents(); loadRsvps() }
  }, [profile])

  async function loadProfile(userId) {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single()
    setProfile(data ?? null)
    setAuthLoading(false)
  }

  async function loadEvents() {
    setLoading(true)
    const { data } = await supabase
      .from('events').select('*')
      .eq('school_id', profile.school_id)
      .order('date', { ascending: true })
    setEvents(data || [])
    setLoading(false)
  }

  async function loadRsvps() {
    if (!authUser) return
    const { data } = await supabase.from('rsvps').select('event_id, status').eq('user_id', authUser.id)
    if (data) {
      const map = {}
      data.forEach(r => { map[r.event_id] = r.status })
      setRsvps(map)
    }
  }

  // School search — queries Supabase live
  async function searchSchools(state_abbr, query) {
    if (!state_abbr) return []
    let q = supabase.from('schools').select('id, name, city, county, state_abbr').eq('state_abbr', state_abbr).limit(50)
    if (query && query.trim().length > 0) q = q.ilike('name', `%${query.trim()}%`)
    else q = q.order('name', { ascending: true })
    const { data } = await q
    return data || []
  }

  async function getCountiesForState(state_abbr) {
    const { data } = await supabase.from('schools').select('county').eq('state_abbr', state_abbr)
    if (!data) return []
    const unique = [...new Set(data.map(r => r.county))].filter(Boolean).sort()
    return unique
  }

  async function getSchoolsForCounty(state_abbr, county) {
    const { data } = await supabase.from('schools').select('id, name, city').eq('state_abbr', state_abbr).eq('county', county).order('name')
    return data || []
  }

  // Auth
  async function signUp(email, password) {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw error
    return data
  }

  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  }

  async function signOut() {
    await supabase.auth.signOut()
    setProfile(null); setEvents([]); setRsvps({})
  }

  // Profile
  async function createProfile({ name, school_id, school_name, county, state_abbr, grad_year }) {
    const initials = name.trim().split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    const { data, error } = await supabase.from('profiles')
      .insert({ id: authUser.id, name: name.trim(), initials, school_id, school_name, county, state_abbr, grad_year })
      .select().single()
    if (error) throw error
    setProfile(data)
    return data
  }

  async function updateProfile({ name, bio }) {
    const initials = name.trim().split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    const { data, error } = await supabase.from('profiles')
      .update({ name: name.trim(), initials, bio: bio.trim() })
      .eq('id', authUser.id).select().single()
    if (error) throw error
    setProfile(data)
  }

  // Events
  async function createEvent({ title, emoji, cover_url, date, time, description, location, theme, privacy }) {
    const { data, error } = await supabase.from('events').insert({
      title, emoji, cover_url, date, time, description,
      location: location || 'Revealed after host confirms your RSVP',
      theme, privacy,
      school_id:     profile.school_id,
      school_name:   profile.school_name,
      host_id:       authUser.id,
      host_name:     profile.name,
      host_initials: profile.initials,
      grad_year:     profile.grad_year,
    }).select().single()
    if (error) throw error
    setEvents(prev => [...prev, data].sort((a, b) => a.date.localeCompare(b.date)))
    return data
  }

  async function uploadEventPhoto(file) {
    const ext = file.name.split('.').pop()
    const path = `event-covers/${authUser.id}-${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('gradparty').upload(path, file)
    if (error) throw error
    const { data } = supabase.storage.from('gradparty').getPublicUrl(path)
    return data.publicUrl
  }

  // RSVPs
  async function setRsvp(eventId, status) {
    const current = rsvps[eventId]
    if (current === status) {
      await supabase.from('rsvps').delete().eq('event_id', eventId).eq('user_id', authUser.id)
      setRsvps(prev => { const n = { ...prev }; delete n[eventId]; return n })
      return
    }
    const { error } = await supabase.from('rsvps')
      .upsert({ event_id: eventId, user_id: authUser.id, status }, { onConflict: 'event_id,user_id' })
    if (error) throw error
    setRsvps(prev => ({ ...prev, [eventId]: status }))
  }

  function getInviteLink(eventId) {
    return `${window.location.origin}/invite/${eventId}`
  }

  const value = {
    authUser, profile, authLoading,
    signUp, signIn, signOut,
    createProfile, updateProfile,
    events, loading, loadEvents,
    createEvent, uploadEventPhoto,
    rsvps, setRsvp,
    getInviteLink,
    searchSchools, getCountiesForState, getSchoolsForCounty,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}

export const AV_COLORS = [
  ['rgba(168,85,247,.3)', '#a855f7'],
  ['rgba(59,130,246,.3)', '#3b82f6'],
  ['rgba(236,72,153,.3)', '#ec4899'],
  ['rgba(16,185,129,.3)', '#10b981'],
  ['rgba(245,158,11,.3)', '#f59e0b'],
  ['rgba(239,68,68,.3)',  '#ef4444'],
  ['rgba(14,165,233,.3)', '#0ea5e9'],
  ['rgba(251,146,60,.3)', '#fb923c'],
]

export function avStyle(idx = 0) {
  const [bg, tc] = AV_COLORS[idx % AV_COLORS.length]
  return { background: bg, color: tc }
}

export function formatTime(t) {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}:${m.toString().padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}

export function formatDate(d) {
  if (!d) return ''
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatDateLong(d) {
  if (!d) return ''
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}

export function heatColor(n) {
  if (!n) return null
  if (n <= 2) return '#10b981'
  if (n <= 4) return '#f59e0b'
  return '#ef4444'
}

export function privacyLabel(p) {
  return { pub: '🌐 Public', friends: '👥 Friends', invite: '🔒 Invite only' }[p] || p
}

export function privacyBadgeClass(p) {
  return { pub: 'badge-pub', friends: 'badge-friends', invite: 'badge-invite' }[p] || 'badge-pub'
}
