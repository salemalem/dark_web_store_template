'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { getWallet, fundEscrow, releaseEscrowToSeller, refundEscrowToBuyer } from '@/lib/wallet'
import PageHeader from '@/components/PageHeader'

interface EscrowTransaction {
  id: string
  listing_id: string
  buyer_id: string
  seller_id: string
  amount: number
  currency: string
  status: string
  funded_at: string | null
  released_at: string | null
  created_at: string
  listing_title?: string
  buyer_username?: string
  seller_username?: string
}

export default function EscrowPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [transactions, setTransactions] = useState<EscrowTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [walletBalance, setWalletBalance] = useState(0)

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/login')
        return
      }
      setUser(user)
      await loadData(user)
    })()
  }, [router])

  const loadData = async (currentUser: any) => {
    try {
      const wallet = await getWallet(currentUser.id)
      if (wallet) {
        setWalletBalance(parseFloat(wallet.balance.toString()))
      }

      const { data, error } = await supabase
        .from('escrow_transactions')
        .select(`
          *,
          listing:listing_id(title)
        `)
        .or(`buyer_id.eq.${currentUser.id},seller_id.eq.${currentUser.id}`)
        .order('created_at', { ascending: false })

      if (error) throw error

      const transactionsWithUsernames = await Promise.all(
        (data || []).map(async (txn: any) => {
          const [buyerProfile, sellerProfile] = await Promise.all([
            supabase.from('profiles').select('username').eq('id', txn.buyer_id).maybeSingle(),
            supabase.from('profiles').select('username').eq('id', txn.seller_id).maybeSingle(),
          ])

          return {
            ...txn,
            listing_title: txn.listing?.title || 'Unknown Listing',
            buyer_username: buyerProfile.data?.username || 'Unknown',
            seller_username: sellerProfile.data?.username || 'Unknown',
          }
        })
      )

      setTransactions(transactionsWithUsernames)
    } catch (error) {
      console.error('Error loading transactions:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFundEscrow = async (txnId: string, amount: number) => {
    if (walletBalance < amount) {
      alert(`Insufficient balance. You have $${walletBalance.toFixed(2)} but need $${amount.toFixed(2)}. Please deposit funds in your wallet first.`)
      return
    }

    if (!confirm(`Fund escrow with $${amount.toFixed(2)} from your wallet?`)) {
      return
    }

    try {
      const success = await fundEscrow(user!.id, amount, txnId)
      if (!success) {
        alert('Failed to fund escrow')
        return
      }

      const { error } = await supabase
        .from('escrow_transactions')
        .update({
          status: 'funded',
          funded_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', txnId)

      if (error) throw error

      alert('Escrow funded successfully!')
      await loadData(user)
    } catch (error) {
      console.error('Error funding escrow:', error)
      alert('An error occurred while funding escrow')
    }
  }

  const handleReleasePayment = async (txn: EscrowTransaction) => {
    if (!confirm(`Release $${txn.amount.toFixed(2)} to seller ${txn.seller_username}?`)) {
      return
    }

    try {
      const success = await releaseEscrowToSeller(txn.seller_id, txn.amount, txn.id)
      if (!success) {
        alert('Failed to release payment')
        return
      }

      const { error } = await supabase
        .from('escrow_transactions')
        .update({
          status: 'released',
          released_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', txn.id)

      if (error) throw error

      alert('Payment released successfully!')
      await loadData(user)
    } catch (error) {
      console.error('Error releasing payment:', error)
      alert('An error occurred')
    }
  }

  const handleCancelEscrow = async (txn: EscrowTransaction) => {
    if (!confirm('Cancel this escrow transaction? Funds will be refunded if already funded.')) {
      return
    }

    try {
      if (txn.status === 'funded') {
        const success = await refundEscrowToBuyer(txn.buyer_id, txn.amount, txn.id)
        if (!success) {
          alert('Failed to refund')
          return
        }
      }

      const { error } = await supabase
        .from('escrow_transactions')
        .update({
          status: 'cancelled',
          updated_at: new Date().toISOString(),
        })
        .eq('id', txn.id)

      if (error) throw error

      alert('Escrow cancelled successfully!')
      await loadData(user)
    } catch (error) {
      console.error('Error cancelling escrow:', error)
      alert('An error occurred')
    }
  }

  const handleDispute = async (txnId: string) => {
    if (!confirm('Open a dispute for this transaction?')) {
      return
    }

    try {
      const { error } = await supabase
        .from('escrow_transactions')
        .update({
          status: 'disputed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', txnId)

      if (error) throw error

      alert('Dispute opened. A moderator will review this transaction.')
      await loadData(user)
    } catch (error) {
      console.error('Error opening dispute:', error)
      alert('An error occurred')
    }
  }

  if (loading) {
    return <div>Loading transactions...</div>
  }

  return (
    <div>
      <PageHeader
        title="Escrow Transactions"
        links={[
          { href: '/', label: 'Back to marketplace' },
          { href: '/wallet', label: `My Wallet ($${walletBalance.toFixed(2)})` }
        ]}
      />

      <h3>How Escrow Works:</h3>
      <ol>
        <li><strong>Pending:</strong> Transaction created, buyer needs to fund from wallet</li>
        <li><strong>Funded:</strong> Buyer has deposited funds from wallet into escrow</li>
        <li><strong>Released:</strong> Buyer confirmed delivery, funds transferred to seller's wallet</li>
        <li><strong>Disputed:</strong> Issue requiring resolution</li>
        <li><strong>Cancelled:</strong> Transaction cancelled, funds refunded to buyer's wallet</li>
      </ol>

      <hr />

      {transactions.length === 0 ? (
        <p>No escrow transactions yet. Start one from a listing page.</p>
      ) : (
        <table border={1} cellPadding={10} cellSpacing={0}>
          <thead>
            <tr>
              <th>Listing</th>
              <th>Amount</th>
              <th>Role</th>
              <th>Other Party</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((txn) => {
              const isBuyer = txn.buyer_id === user!.id
              const otherParty = isBuyer ? txn.seller_username : txn.buyer_username

              return (
                <tr key={txn.id}>
                  <td>
                    <a href={`/listing/${txn.listing_id}`}>{txn.listing_title}</a>
                  </td>
                  <td>${txn.amount.toFixed(2)} {txn.currency}</td>
                  <td>{isBuyer ? 'Buyer' : 'Seller'}</td>
                  <td>{otherParty}</td>
                  <td>{txn.status.toUpperCase()}</td>
                  <td>
                    {isBuyer && txn.status === 'pending' && (
                      <>
                        <button onClick={() => handleFundEscrow(txn.id, txn.amount)}>
                          Fund from Wallet
                        </button>
                        {' '}
                        <button onClick={() => handleCancelEscrow(txn)}>Cancel</button>
                      </>
                    )}
                    {isBuyer && txn.status === 'funded' && (
                      <>
                        <button onClick={() => handleReleasePayment(txn)}>
                          Release Payment
                        </button>
                        {' '}
                        <button onClick={() => handleDispute(txn.id)}>Dispute</button>
                      </>
                    )}
                    {txn.status === 'released' && <span>Completed</span>}
                    {txn.status === 'cancelled' && <span>Cancelled</span>}
                    {txn.status === 'disputed' && <span>Under Review</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}
