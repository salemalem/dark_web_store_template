'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      window.location.href = '/'
    }
  }

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Login - Secure Marketplace</title>
      </head>
      <body>
        <h1>Login</h1>
        <p><a href="/">Back to Marketplace</a></p>

        <hr />

        <form onSubmit={handleLogin}>
          <div>
            <label htmlFor="email">Email:</label><br />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              size={30}
            />
          </div>

          <br />

          <div>
            <label htmlFor="password">Password:</label><br />
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              size={30}
            />
          </div>

          <br />

          {error && (
            <div style={{ color: 'red', marginBottom: '10px' }}>
              Error: {error}
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <hr />

        <p>
          Don't have an account? <a href="/auth/signup">Sign up here</a>
        </p>
      </body>
    </html>
  )
}
