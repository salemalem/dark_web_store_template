'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    if (authData.user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: authData.user.id,
            username,
          },
        ])

      if (profileError) {
        setError('Account created but profile setup failed. Please contact support.')
        setLoading(false)
        return
      }

      window.location.href = '/auth/login'
    }
  }

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Sign Up - Secure Marketplace</title>
      </head>
      <body>
        <h1>Sign Up</h1>
        <p><a href="/">Back to Marketplace</a></p>

        <hr />

        <form onSubmit={handleSignup}>
          <div>
            <label htmlFor="username">Username (anonymous display name):</label><br />
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              size={30}
            />
          </div>

          <br />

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
            <label htmlFor="password">Password (minimum 6 characters):</label><br />
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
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
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <hr />

        <p>
          Already have an account? <a href="/auth/login">Login here</a>
        </p>

        <hr />

        <footer>
          <p>
            <small>
              Your email is only used for account recovery. Choose a privacy-focused email provider
              for maximum anonymity.
            </small>
          </p>
        </footer>
      </body>
    </html>
  )
}
