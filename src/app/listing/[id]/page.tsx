'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useParams } from 'next/navigation'
import PageHeader from '@/components/PageHeader'

export default function ListingDetailPage() {
  const params = useParams()
  const id = params.id as string

  const [user, setUser] = useState<any>(null)
  const [listing, setListing] = useState<any>(null)
  const [seller, setSeller] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [transaction, setTransaction] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [messageContent, setMessageContent] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)
  const [messageError, setMessageError] = useState('')

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      const { data: listingData } = await supabase
        .from('listings')
        .select('*, categories(name)')
        .eq('id', id)
        .maybeSingle()

      setListing(listingData)

      if (listingData) {
        const { data: sellerData } = await supabase
          .from('profiles')
          .select('username')
          .eq('id', listingData.user_id)
          .maybeSingle()

        setSeller(sellerData)

        if (user) {
          const { data: messagesData } = await supabase
            .from('messages')
            .select('*, profiles!messages_sender_id_fkey(username)')
            .eq('listing_id', id)
            .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
            .order('created_at', { ascending: true })

          setMessages(messagesData || [])

          const { data: txData } = await supabase
            .from('escrow_transactions')
            .select('*')
            .eq('listing_id', id)
            .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
            .maybeSingle()

          setTransaction(txData)
        }
      }

      setLoading(false)
    })()
  }, [id])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    setSendingMessage(true)
    setMessageError('')

    if (!user) {
      setMessageError('You must be logged in to send messages')
      setSendingMessage(false)
      return
    }

    const { error } = await supabase
      .from('messages')
      .insert([
        {
          listing_id: id,
          sender_id: user.id,
          recipient_id: listing.user_id,
          content: messageContent,
        },
      ])

    if (error) {
      setMessageError(error.message)
      setSendingMessage(false)
    } else {
      setMessageContent('')
      setSendingMessage(false)

      const { data: messagesData } = await supabase
        .from('messages')
        .select('*, profiles!messages_sender_id_fkey(username)')
        .eq('listing_id', id)
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order('created_at', { ascending: true })

      setMessages(messagesData || [])
    }
  }

  const handleCreateEscrow = async () => {
    if (!user || !listing) return

    const { error } = await supabase
      .from('escrow_transactions')
      .insert([
        {
          listing_id: id,
          buyer_id: user.id,
          seller_id: listing.user_id,
          amount: listing.price,
          currency: listing.currency,
          status: 'pending',
        },
      ])

    if (!error) {
      const { data: txData } = await supabase
        .from('escrow_transactions')
        .select('*')
        .eq('listing_id', id)
        .eq('buyer_id', user.id)
        .maybeSingle()

      setTransaction(txData)
    }
  }

  const handleReleaseEscrow = async () => {
    if (!transaction) return

    const { error } = await supabase
      .from('escrow_transactions')
      .update({
        status: 'released',
        released_at: new Date().toISOString(),
      })
      .eq('id', transaction.id)

    if (!error) {
      await supabase
        .from('listings')
        .update({ status: 'sold' })
        .eq('id', id)

      window.location.reload()
    }
  }

  if (loading) {
    return <p>Loading...</p>
  }

  if (!listing) {
    return (
      <div>
        <h1>Listing Not Found</h1>
        <p><a href="/">Back to Marketplace</a></p>
      </div>
    )
  }

  const isSeller = user && listing.user_id === user.id
  const isBuyer = user && listing.user_id !== user.id

  return (
    <div>
      <PageHeader
        title={listing.title}
        links={[{ href: '/', label: 'Back to Marketplace' }]}
      />

      <table>
        <tbody>
          <tr>
            <td><strong>Price:</strong></td>
            <td>{listing.price} {listing.currency}</td>
          </tr>
          <tr>
            <td><strong>Category:</strong></td>
            <td>{(listing.categories as any)?.name}</td>
          </tr>
          <tr>
            <td><strong>Location:</strong></td>
            <td>{listing.location || 'Not specified'}</td>
          </tr>
          <tr>
            <td><strong>Seller:</strong></td>
            <td>{seller?.username || 'Anonymous'}</td>
          </tr>
          <tr>
            <td><strong>Status:</strong></td>
            <td>{listing.status}</td>
          </tr>
          <tr>
            <td><strong>Posted:</strong></td>
            <td>{new Date(listing.created_at).toLocaleDateString()}</td>
          </tr>
        </tbody>
      </table>

      <hr />

      <h2>Description</h2>
      <pre>{listing.description}</pre>

      <hr />

      <h2>Contact Method</h2>
      <pre>{listing.contact_method}</pre>

      <hr />

      {user && listing.status === 'active' && (
        <>
          <h2>Secure Messaging</h2>
          {isSeller && <p><em>You are the seller of this item.</em></p>}
          {isBuyer && (
            <>
              <form onSubmit={handleSendMessage}>
                <textarea
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  rows={4}
                  cols={60}
                  placeholder="Send a message to the seller..."
                  required
                />
                <br />
                {messageError && <div>Error: {messageError}</div>}
                <button type="submit" disabled={sendingMessage}>
                  {sendingMessage ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </>
          )}

          {messages.length > 0 && (
            <div>
              <h3>Message History</h3>
              {messages.map((msg) => (
                <div key={msg.id}>
                  <p>
                    <strong>{(msg.profiles as any)?.username || 'Anonymous'}:</strong> {msg.content}
                    <br />
                    <small>{new Date(msg.created_at).toLocaleString()}</small>
                  </p>
                  <hr />
                </div>
              ))}
            </div>
          )}

          <hr />

          <h2>Escrow Transaction</h2>
          {transaction ? (
            <div>
              <p><strong>Status:</strong> {transaction.status}</p>
              <p><strong>Amount:</strong> {transaction.amount} {transaction.currency}</p>
              {transaction.status === 'pending' && <p><em>Escrow is pending. Waiting for funds.</em></p>}
              {transaction.status === 'funded' && isBuyer && (
                <>
                  <p>Funds are in escrow. Release payment when you receive the item.</p>
                  <button onClick={handleReleaseEscrow}>Release Payment to Seller</button>
                </>
              )}
              {transaction.status === 'released' && <p><em>Payment has been released to the seller.</em></p>}
            </div>
          ) : (
            <>
              {isBuyer && (
                <>
                  <p>Create an escrow transaction for secure payment.</p>
                  <button onClick={handleCreateEscrow}>Create Escrow Transaction</button>
                </>
              )}
              {isSeller && <p><em>Waiting for buyer to initiate escrow transaction.</em></p>}
            </>
          )}
        </>
      )}

      {!user && (
        <>
          <hr />
          <p><strong><a href="/auth/login">Login</a> to message the seller or create an escrow transaction.</strong></p>
        </>
      )}

      {listing.status === 'sold' && (
        <>
          <hr />
          <p><strong>This item has been sold.</strong></p>
        </>
      )}

      <hr />

      <p>
        <small>
          Always verify seller reputation before making purchases.
          <br />
          Use escrow services for secure transactions.
          <br />
          Report suspicious activity to community moderators.
        </small>
      </p>
    </div>
  )
}
