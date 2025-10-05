import { createClient } from '@supabase/supabase-js'
import type { Listing } from '@/lib/types'
import AuthStatus from '@/components/AuthStatus'
import { getCategories } from '@/lib/categories'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseAnonKey)

export default async function Page({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams
  const categories = getCategories()

  let query = supabase
    .from('listings')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: false })

  if (category) {
    query = query.eq('category_id', category)
  }

  const { data: listings } = await query

  const activeCategory = category ? categories.find(c => c.id === category) : null

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Marketplace - Secure Trading Platform</title>
      </head>
      <body>
        <h1>Secure Marketplace</h1>
        <p>Privacy-focused trading platform for censorship-resistant commerce</p>

        <AuthStatus />

        <hr />

        <h2>Categories</h2>
        <ul>
          <li>
            {!activeCategory ? <strong>All Listings</strong> : <a href="/">All Listings</a>}
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              {activeCategory?.id === cat.id ? (
                <strong>{cat.name}</strong>
              ) : (
                <a href={`/?category=${cat.id}`}>{cat.name}</a>
              )}
            </li>
          ))}
        </ul>

        <hr />

        <h2>
          {activeCategory ? `${activeCategory.name} Listings` : 'All Active Listings'} ({listings?.length || 0})
        </h2>

        {!listings || listings.length === 0 ? (
          <p>No active listings found. Be the first to post!</p>
        ) : (
          <table border={1} cellPadding={8} cellSpacing={0}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Price</th>
                <th>Location</th>
                <th>Posted</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((listing: any) => {
                const listingCategory = categories.find(c => c.id === listing.category_id)
                return (
                  <tr key={listing.id}>
                    <td>
                      <strong>{listing.title}</strong>
                    </td>
                    <td>{listingCategory?.name || 'Unknown'}</td>
                    <td>{listing.price} {listing.currency}</td>
                    <td>{listing.location || 'Not specified'}</td>
                    <td>{new Date(listing.created_at).toLocaleDateString()}</td>
                    <td>
                      <a href={`/listing/${listing.id}`}>View Details</a>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}

        <hr />

        <h2>Post New Listing</h2>
        <p><a href="/post">Create a new listing</a></p>

        <hr />

        <footer>
          <p>
            <small>
              This is a privacy-focused marketplace. No tracking, no JavaScript required.
              <br />
              Always verify seller credentials and use secure payment methods.
              <br />
              For support: Contact your local community administrator
            </small>
          </p>
        </footer>
      </body>
    </html>
  )
}
