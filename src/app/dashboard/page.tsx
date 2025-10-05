'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import PageHeader from '@/components/PageHeader'
import DataTable from '@/components/DataTable'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [username, setUsername] = useState('')
  const [listings, setListings] = useState<any[]>([])
  const [messages, setMessages] = useState<any[]>([])
  const [transactions, setTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        window.location.href = '/auth/login'
        return
      }

      setUser(user)

      const { data: profile } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', user.id)
        .maybeSingle()

      if (profile) {
        setUsername(profile.username)
      }

      const { data: listingsData } = await supabase
        .from('listings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      setListings(listingsData || [])

      const { data: messagesData } = await supabase
        .from('messages')
        .select('*, listings(title)')
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order('created_at', { ascending: false })
        .limit(10)

      setMessages(messagesData || [])

      const { data: transactionsData } = await supabase
        .from('escrow_transactions')
        .select('*, listings(title)')
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
        .order('created_at', { ascending: false })

      setTransactions(transactionsData || [])

      setLoading(false)
    })()
  }, [])

  if (loading) {
    return <p>Loading...</p>
  }

  const listingColumns = [
    { header: 'Title', key: 'title' },
    { header: 'Price', key: 'price', render: (val: any, row: any) => `${val} ${row.currency}` },
    { header: 'Status', key: 'status' },
    { header: 'Posted', key: 'created_at', render: (val: string) => new Date(val).toLocaleDateString() },
    { header: 'Action', key: 'id', render: (val: string) => <a href={`/listing/${val}`}>View</a> },
  ]

  const transactionColumns = [
    { header: 'Listing', key: 'listings', render: (val: any) => val?.title || 'Unknown' },
    { header: 'Amount', key: 'amount', render: (val: any, row: any) => `${val} ${row.currency}` },
    { header: 'Status', key: 'status' },
    { header: 'Date', key: 'created_at', render: (val: string) => new Date(val).toLocaleDateString() },
  ]

  return (
    <div>
      <PageHeader
        title="Dashboard"
        links={[
          { href: '/', label: 'Back to Marketplace' },
          { href: '/post', label: 'Post New Listing' }
        ]}
      />

      <p>Welcome, <strong>{username}</strong></p>

      <hr />

      <h2>My Listings ({listings.length})</h2>
      <DataTable
        columns={listingColumns}
        data={listings}
        emptyMessage="You haven't posted any listings yet."
      />

      <hr />

      <h2>Recent Messages ({messages.length})</h2>
      {messages.length === 0 ? (
        <p>No messages yet.</p>
      ) : (
        <ul>
          {messages.map((msg) => (
            <li key={msg.id}>
              <strong>{(msg.listings as any)?.title || 'Unknown listing'}:</strong> {msg.content.substring(0, 50)}...
              <br />
              <small>{new Date(msg.created_at).toLocaleString()}</small>
            </li>
          ))}
        </ul>
      )}

      <hr />

      <h2>Escrow Transactions ({transactions.length})</h2>
      <DataTable
        columns={transactionColumns}
        data={transactions}
        emptyMessage="No transactions yet."
      />

      <hr />

      <p>
        <small>
          Keep your account secure. Never share your password.
          <br />
          Use encrypted communication methods for buyer-seller contact.
        </small>
      </p>
    </div>
  )
}
