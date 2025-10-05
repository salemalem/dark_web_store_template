'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function AuthStatus() {
  const [user, setUser] = useState<any>(null)
  const [username, setUsername] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('username')
          .eq('id', user.id)
          .maybeSingle()

        if (profile) {
          setUsername(profile.username)
        }
      }

      setLoading(false)
    })()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        setUser(session?.user ?? null)

        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('username')
            .eq('id', session.user.id)
            .maybeSingle()

          if (profile) {
            setUsername(profile.username)
          }
        } else {
          setUsername('')
        }
      })()
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  if (loading) {
    return <p>Loading...</p>
  }

  if (user) {
    return (
      <div>
        <p>
          Logged in as: <strong>{username || 'Anonymous'}</strong> |{' '}
          <a href="/wallet">Wallet</a> |{' '}
          <a href="/messages">Messages</a> |{' '}
          <a href="/escrow">Escrow</a> |{' '}
          <button onClick={handleLogout} style={{ cursor: 'pointer' }}>
            Logout
          </button>
        </p>
      </div>
    )
  }

  return (
    <p>
      <a href="/auth/login">Login</a> | <a href="/auth/signup">Sign Up</a>
    </p>
  )
}
