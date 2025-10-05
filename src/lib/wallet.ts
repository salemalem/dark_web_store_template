import { supabase } from './supabase'

export interface Wallet {
  id: string
  user_id: string
  balance: number
  created_at: string
  updated_at: string
}

export interface WalletTransaction {
  id: string
  wallet_id: string
  user_id: string
  type: 'deposit' | 'withdrawal' | 'escrow_fund' | 'escrow_release' | 'escrow_refund'
  amount: number
  balance_after: number
  description: string
  reference_id: string | null
  status: 'pending' | 'completed' | 'failed'
  created_at: string
}

export async function getWallet(userId: string): Promise<Wallet | null> {
  const { data, error } = await supabase
    .from('wallets')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    console.error('Error fetching wallet:', error)
    return null
  }

  return data
}

export async function getOrCreateWallet(userId: string): Promise<Wallet | null> {
  let wallet = await getWallet(userId)

  if (!wallet) {
    const { data, error } = await supabase
      .from('wallets')
      .insert([{ user_id: userId, balance: 0 }])
      .select()
      .single()

    if (error) {
      console.error('Error creating wallet:', error)
      return null
    }

    wallet = data
  }

  return wallet
}

export async function depositFunds(userId: string, amount: number, description: string = 'Deposit'): Promise<boolean> {
  try {
    const wallet = await getOrCreateWallet(userId)
    if (!wallet) return false

    const newBalance = parseFloat(wallet.balance.toString()) + amount

    const { error: walletError } = await supabase
      .from('wallets')
      .update({ balance: newBalance, updated_at: new Date().toISOString() })
      .eq('user_id', userId)

    if (walletError) throw walletError

    const { error: txError } = await supabase
      .from('wallet_transactions')
      .insert([{
        wallet_id: wallet.id,
        user_id: userId,
        type: 'deposit',
        amount,
        balance_after: newBalance,
        description,
        status: 'completed',
      }])

    if (txError) throw txError

    return true
  } catch (error) {
    console.error('Error depositing funds:', error)
    return false
  }
}

export async function withdrawFunds(userId: string, amount: number, description: string = 'Withdrawal'): Promise<boolean> {
  try {
    const wallet = await getWallet(userId)
    if (!wallet) return false

    const currentBalance = parseFloat(wallet.balance.toString())
    if (currentBalance < amount) {
      console.error('Insufficient balance')
      return false
    }

    const newBalance = currentBalance - amount

    const { error: walletError } = await supabase
      .from('wallets')
      .update({ balance: newBalance, updated_at: new Date().toISOString() })
      .eq('user_id', userId)

    if (walletError) throw walletError

    const { error: txError } = await supabase
      .from('wallet_transactions')
      .insert([{
        wallet_id: wallet.id,
        user_id: userId,
        type: 'withdrawal',
        amount: -amount,
        balance_after: newBalance,
        description,
        status: 'completed',
      }])

    if (txError) throw txError

    return true
  } catch (error) {
    console.error('Error withdrawing funds:', error)
    return false
  }
}

export async function fundEscrow(userId: string, amount: number, escrowId: string): Promise<boolean> {
  try {
    const wallet = await getWallet(userId)
    if (!wallet) return false

    const currentBalance = parseFloat(wallet.balance.toString())
    if (currentBalance < amount) {
      console.error('Insufficient balance')
      return false
    }

    const newBalance = currentBalance - amount

    const { error: walletError } = await supabase
      .from('wallets')
      .update({ balance: newBalance, updated_at: new Date().toISOString() })
      .eq('user_id', userId)

    if (walletError) throw walletError

    const { error: txError } = await supabase
      .from('wallet_transactions')
      .insert([{
        wallet_id: wallet.id,
        user_id: userId,
        type: 'escrow_fund',
        amount: -amount,
        balance_after: newBalance,
        description: 'Funds locked in escrow',
        reference_id: escrowId,
        status: 'completed',
      }])

    if (txError) throw txError

    return true
  } catch (error) {
    console.error('Error funding escrow:', error)
    return false
  }
}

export async function releaseEscrowToSeller(sellerId: string, amount: number, escrowId: string): Promise<boolean> {
  try {
    const wallet = await getOrCreateWallet(sellerId)
    if (!wallet) return false

    const newBalance = parseFloat(wallet.balance.toString()) + amount

    const { error: walletError } = await supabase
      .from('wallets')
      .update({ balance: newBalance, updated_at: new Date().toISOString() })
      .eq('user_id', sellerId)

    if (walletError) throw walletError

    const { error: txError } = await supabase
      .from('wallet_transactions')
      .insert([{
        wallet_id: wallet.id,
        user_id: sellerId,
        type: 'escrow_release',
        amount,
        balance_after: newBalance,
        description: 'Payment received from escrow',
        reference_id: escrowId,
        status: 'completed',
      }])

    if (txError) throw txError

    return true
  } catch (error) {
    console.error('Error releasing escrow:', error)
    return false
  }
}

export async function refundEscrowToBuyer(buyerId: string, amount: number, escrowId: string): Promise<boolean> {
  try {
    const wallet = await getWallet(buyerId)
    if (!wallet) return false

    const newBalance = parseFloat(wallet.balance.toString()) + amount

    const { error: walletError } = await supabase
      .from('wallets')
      .update({ balance: newBalance, updated_at: new Date().toISOString() })
      .eq('user_id', buyerId)

    if (walletError) throw walletError

    const { error: txError } = await supabase
      .from('wallet_transactions')
      .insert([{
        wallet_id: wallet.id,
        user_id: buyerId,
        type: 'escrow_refund',
        amount,
        balance_after: newBalance,
        description: 'Refund from cancelled escrow',
        reference_id: escrowId,
        status: 'completed',
      }])

    if (txError) throw txError

    return true
  } catch (error) {
    console.error('Error refunding escrow:', error)
    return false
  }
}

export async function getWalletTransactions(userId: string, limit: number = 50): Promise<WalletTransaction[]> {
  const { data, error } = await supabase
    .from('wallet_transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('Error fetching transactions:', error)
    return []
  }

  return data || []
}
