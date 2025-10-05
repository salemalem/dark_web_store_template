'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import PageHeader from '@/components/PageHeader'
import FormField from '@/components/FormField'
import { getCategories } from '@/lib/categories'

export default function PostPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const categories = getCategories()

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        window.location.href = '/auth/login'
        return
      }

      setUser(user)
      setLoading(false)
    })()
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    const formData = new FormData(e.currentTarget)

    const { error } = await supabase
      .from('listings')
      .insert([
        {
          user_id: user.id,
          category_id: formData.get('category_id'),
          title: formData.get('title'),
          description: formData.get('description'),
          price: parseFloat(formData.get('price') as string),
          currency: formData.get('currency'),
          location: formData.get('location') || '',
          contact_method: formData.get('contact_method'),
          status: 'active',
        },
      ])

    if (error) {
      setError(error.message)
      setSubmitting(false)
    } else {
      setSuccess(true)
      setTimeout(() => {
        window.location.href = '/dashboard'
      }, 2000)
    }
  }

  if (loading) {
    return <p>Loading...</p>
  }

  if (success) {
    return (
      <div>
        <h1>Success!</h1>
        <p>Your listing has been posted. Redirecting to dashboard...</p>
      </div>
    )
  }

  const categoryOptions = [
    { value: '', label: 'Select a category' },
    ...categories.map((cat) => ({ value: cat.id, label: cat.name }))
  ]

  const currencyOptions = [
    { value: 'USD', label: 'USD' },
    { value: 'EUR', label: 'EUR' },
    { value: 'GBP', label: 'GBP' },
    { value: 'BTC', label: 'BTC' },
    { value: 'LOCAL', label: 'Local Currency' },
  ]

  return (
    <div>
      <PageHeader
        title="Post New Listing"
        links={[
          { href: '/', label: 'Back to Marketplace' },
          { href: '/dashboard', label: 'My Dashboard' }
        ]}
      />

      <form onSubmit={handleSubmit}>
        <table>
          <tbody>
            <FormField
              label="Title *"
              name="title"
              type="text"
              required
              placeholder="Brief title for your listing"
            />
            <FormField
              label="Category *"
              name="category_id"
              type="select"
              required
              options={categoryOptions}
            />
            <tr>
              <td><label htmlFor="price">Price *</label></td>
              <td>
                <input
                  type="number"
                  id="price"
                  name="price"
                  required
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                />
                {' '}
                <select name="currency">
                  {currencyOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </td>
            </tr>
            <FormField
              label="Location"
              name="location"
              type="text"
              placeholder="General area (optional)"
            />
            <FormField
              label="Description *"
              name="description"
              type="textarea"
              required
              rows={10}
              cols={50}
              placeholder="Detailed description of your item or service"
            />
            <FormField
              label="Contact Method *"
              name="contact_method"
              type="textarea"
              required
              rows={4}
              cols={50}
              placeholder="How buyers can contact you (encrypted email, secure messaging, etc.)"
            />
            <tr>
              <td></td>
              <td>
                {error && <div>Error: {error}</div>}
                <button type="submit" disabled={submitting}>
                  {submitting ? 'Posting...' : 'Post Listing'}
                </button>
                {' '}
                <button type="reset">Clear Form</button>
              </td>
            </tr>
          </tbody>
        </table>
      </form>

      <hr />

      <h2>Privacy &amp; Security Tips</h2>
      <ul>
        <li>Never include personal identifying information in your listings</li>
        <li>Use encrypted communication methods when possible</li>
        <li>Meet in public places for local exchanges</li>
        <li>Use escrow services for high-value transactions</li>
        <li>Report suspicious activity to your community moderators</li>
      </ul>

      <hr />

      <p>
        <small>
          All listings are subject to community guidelines.
          <br />
          Illegal activities are prohibited and will be removed.
        </small>
      </p>
    </div>
  )
}
