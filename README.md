# Secure Marketplace

A privacy-focused peer-to-peer marketplace platform designed for secure trading with built-in escrow protection and encrypted communication.

## Features

- **Anonymous Trading**: Create listings and trade using anonymous usernames
- **Secure Escrow System**: Built-in escrow protects both buyers and sellers
- **Wallet System**: Deposit funds, manage balance, and track all transactions
- **Direct Messaging**: Communicate securely with other users
- **Privacy First**: Minimal data collection, maximum security

## Quick Start

### Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier available at https://supabase.com)

### Installation

1. Clone this repository:
```bash
git clone <your-repository-url>
cd secure-marketplace
```

2. Install dependencies:
```bash
npm install
```

3. Set up your Supabase project:
   - Create a new project at https://supabase.com
   - Go to Project Settings > API
   - Copy your project URL and anon/public key

4. Create a `.env` file in the root directory:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

5. Set up the database:
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Run the migration files from `supabase/migrations/` in order
   - This will create all necessary tables, security policies, and functions

6. Run the development server:
```bash
npm run dev
```

7. Open your browser to `http://localhost:3000`

## Database Architecture

### Supabase (PostgreSQL + Auth)

This platform uses **Supabase**, which is a complete backend-as-a-service built on top of **PostgreSQL**. Supabase provides:

- **PostgreSQL Database**: All data storage (listings, wallets, transactions, messages, profiles)
- **Authentication**: Built-in email/password authentication with secure session management
- **Row Level Security (RLS)**: Database-level access control for data privacy
- **Real-time capabilities**: For future enhancements

### What's Stored in the Database

The migrations create these PostgreSQL tables:

- `profiles` - User information (anonymous usernames)
- `listings` - Items/services for sale
- `messages` - Buyer-seller communication
- `escrow_transactions` - Secure payment tracking
- `wallets` - User balance management
- `wallet_transactions` - Financial transaction history

All tables include Row Level Security (RLS) policies to protect user data.

### What's Stored in JSON Files

Categories are stored in `/data/categories.json` for easy customization without database changes. This allows you to:
- Modify categories without database migrations
- Keep category structure simple and static
- Version control category definitions

## How to Use

### For Buyers

1. **Sign Up**: Create an account with email and choose an anonymous username
2. **Fund Wallet**: Deposit money into your wallet (for demo: instant deposits)
3. **Browse Listings**: Search for items or services by category
4. **Contact Seller**: Send messages to ask questions
5. **Create Escrow**: Start a secure escrow transaction for the item
6. **Fund Escrow**: Pay from your wallet balance into escrow
7. **Release Payment**: Once you receive the goods, release payment to seller

### For Sellers

1. **Sign Up**: Create an account with an anonymous username
2. **Post Listing**: Create a listing with title, description, price, and contact info
3. **Respond to Messages**: Answer buyer questions
4. **Receive Payment**: When buyer releases escrow, funds go to your wallet
5. **Withdraw**: Transfer funds from wallet to your preferred method

## Security Features

- **Row Level Security (RLS)**: Database-level access control ensures users can only see their own data
- **Anonymous Usernames**: No personally identifiable information required
- **Escrow Protection**: Funds are held securely until both parties confirm
- **Encrypted Communications**: All messages stored securely in database
- **Supabase Auth**: Secure authentication with bcrypt password hashing
- **No Tracking**: No analytics or third-party tracking scripts

## Escrow Process

1. **Pending**: Buyer creates escrow transaction
2. **Funded**: Buyer funds escrow from wallet (money held securely)
3. **Released**: Buyer confirms delivery, seller receives payment in wallet
4. **Disputed**: Either party can open a dispute for review
5. **Cancelled**: Transaction cancelled, funds refunded if already funded

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import project to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Self-Hosting

For maximum privacy and control:

1. Build the project:
```bash
npm run build
```

2. Start the production server:
```bash
npm start
```

3. Configure your web server (nginx, Apache) to proxy to the Next.js server

## Important Notes

### Privacy Considerations

- Use a VPN or Tor for additional anonymity
- Do not include personal information in listings or messages
- Use encrypted email services for account registration
- Consider using cryptocurrency for actual payments (not included in demo)

### Security Best Practices

- Always verify seller reputation through message history
- Use escrow for all transactions
- Meet in public places for local exchanges
- Report suspicious activity

### Legal Disclaimer

This platform is designed for legal commerce only. Users are responsible for complying with their local laws and regulations. The platform operators do not control what users post or trade and are not liable for user actions.

## Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL with built-in auth)
- **Authentication**: Supabase Auth (email/password)
- **Styling**: Plain HTML/CSS
- **Categories**: JSON file (`/data/categories.json`)

## Development

### Project Structure

```
├── data/
│   └── categories.json   # Category definitions
├── src/
│   ├── app/              # Next.js app router pages
│   │   ├── auth/         # Login/signup pages
│   │   ├── listing/      # Individual listing pages
│   │   ├── wallet/       # Wallet management
│   │   ├── escrow/       # Escrow transactions
│   │   ├── dashboard/    # User dashboard
│   │   └── post/         # Create new listing
│   ├── components/       # Reusable React components
│   │   ├── DataTable.tsx # Generic table component
│   │   ├── FormField.tsx # Form input component
│   │   └── PageHeader.tsx# Page header component
│   └── lib/              # Utility functions
│       ├── supabase.ts   # Supabase client
│       ├── wallet.ts     # Wallet operations
│       ├── categories.ts # Category helpers
│       └── types.ts      # TypeScript types
├── supabase/
│   └── migrations/       # Database migrations
└── public/               # Static assets
```

### Adding Features

The codebase is modular and easy to extend:

- Add new pages in `src/app/`
- Create reusable components in `src/components/`
- Add database tables via Supabase migrations
- Extend wallet functionality in `src/lib/wallet.ts`
- Modify categories in `data/categories.json`

### Understanding Supabase

**Supabase IS PostgreSQL** - it's not a separate thing. Supabase is an open-source Firebase alternative that provides:
- PostgreSQL database (the actual database engine)
- Authentication layer (built-in user management)
- Automatic API generation
- Row Level Security enforcement
- Real-time subscriptions
- Storage for files

When you use Supabase, you're using PostgreSQL with extra features on top.

## Support

For technical issues, please open an issue on GitHub.

For security concerns, please email [contact information - add your own]

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

[Add your chosen license here - MIT, GPL, etc.]

## Acknowledgments

Built for communities that need secure, private trading platforms where traditional payment systems may be restricted or monitored.

---

**Stay Safe. Trade Smart. Protect Your Privacy.**
