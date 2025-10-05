export type Category = {
  id: string
  name: string
  slug: string
  description: string
  created_at: string
}

export type Listing = {
  id: string
  user_id: string
  category_id: string | null
  title: string
  description: string
  price: number
  currency: string
  location: string
  contact_method: string
  status: 'active' | 'sold' | 'expired'
  created_at: string
  updated_at: string
}
