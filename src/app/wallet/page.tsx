'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { getOrCreateWallet, getWalletTransactions, depositFunds, withdrawFunds } from '@/lib/wallet'
import type { Wallet, WalletTransaction } from '@/lib/wallet'
import PageHeader from '@/components/PageHeader'
import DataTable from '@/components/DataTable'

export default function WalletPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [wallet, setWallet] = useState<Wallet | null>(null)
  const [transactions, setTransactions] = useState<WalletTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [depositAmount, setDepositAmount] = useState('')
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/login')
        return
      }
      setUser(user)
      await loadWalletData(user.id)
    })()
  }, [router])

  const loadWalletData = async (userId: string) => {
    try {
      const [walletData, txData] = await Promise.all([
        getOrCreateWallet(userId),
        getWalletTransactions(userId, 100)
      ])

      setWallet(walletData)
      setTransactions(txData)
    } catch (error) {
      console.error('Error loading wallet:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = parseFloat(depositAmount)

    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount')
      return
    }

    setProcessing(true)
    try {
      const success = await depositFunds(user!.id, amount, 'Manual deposit')
      if (success) {
        alert('Funds deposited successfully!')
        setDepositAmount('')
        await loadWalletData(user!.id)
      } else {
        alert('Failed to deposit funds')
      }
    } catch (error) {
      console.error('Error depositing:', error)
      alert('An error occurred')
    } finally {
      setProcessing(false)
    }
  }

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = parseFloat(withdrawAmount)

    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount')
      return
    }

    if (wallet && amount > parseFloat(wallet.balance.toString())) {
      alert('Insufficient balance')
      return
    }

    setProcessing(true)
    try {
      const success = await withdrawFunds(user!.id, amount, 'Manual withdrawal')
      if (success) {
        alert('Funds withdrawn successfully!')
        setWithdrawAmount('')
        await loadWalletData(user!.id)
      } else {
        alert('Failed to withdraw funds')
      }
    } catch (error) {
      console.error('Error withdrawing:', error)
      alert('An error occurred')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return <div>Loading wallet...</div>
  }

  const columns = [
    { header: 'Date', key: 'created_at', render: (val: string) => new Date(val).toLocaleString() },
    { header: 'Type', key: 'type', render: (val: string) => val.replace('_', ' ').toUpperCase() },
    { header: 'Description', key: 'description' },
    {
      header: 'Amount',
      key: 'amount',
      render: (val: any) => {
        const amount = parseFloat(val.toString())
        return `${amount > 0 ? '+' : ''}$${Math.abs(amount).toFixed(2)}`
      }
    },
    { header: 'Balance After', key: 'balance_after', render: (val: any) => `$${parseFloat(val.toString()).toFixed(2)}` },
    { header: 'Status', key: 'status', render: (val: string) => val.toUpperCase() },
  ]

  return (
    <div>
      <PageHeader
        title="My Wallet"
        links={[{ href: '/', label: 'Back to marketplace' }]}
      />

      <h2>Current Balance: ${wallet ? parseFloat(wallet.balance.toString()).toFixed(2) : '0.00'}</h2>

      <h3>Deposit Funds</h3>
      <p>Add money to your wallet to make purchases</p>
      <form onSubmit={handleDeposit}>
        <table>
          <tbody>
            <tr>
              <td><label htmlFor="depositAmount">Amount (USD):</label></td>
              <td>
                <input
                  id="depositAmount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </td>
            </tr>
            <tr>
              <td></td>
              <td>
                <button type="submit" disabled={processing}>
                  {processing ? 'Processing...' : 'Deposit'}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </form>
      <p><small>Note: In production, this would integrate with a payment processor. For demo purposes, deposits are instant.</small></p>

      <hr />

      <h3>Withdraw Funds</h3>
      <p>Transfer money from your wallet. Available balance: ${wallet ? parseFloat(wallet.balance.toString()).toFixed(2) : '0.00'}</p>
      <form onSubmit={handleWithdraw}>
        <table>
          <tbody>
            <tr>
              <td><label htmlFor="withdrawAmount">Amount (USD):</label></td>
              <td>
                <input
                  id="withdrawAmount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </td>
            </tr>
            <tr>
              <td></td>
              <td>
                <button type="submit" disabled={processing}>
                  {processing ? 'Processing...' : 'Withdraw'}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </form>

      <hr />

      <h2>Transaction History</h2>
      <DataTable
        columns={columns}
        data={transactions}
        emptyMessage="No transactions yet."
      />
    </div>
  )
}
