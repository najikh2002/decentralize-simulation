# 🧱 Blockchain Simulator

A decentralized blockchain simulation system built with SvelteKit and Supabase.

## Features

### MVP Completed ✅

- **Authentication**: Supabase-based user login/signup
- **Multi-Role System**: Wallet, Node Runner, Validator, Admin
- **Network Management**: Create and join blockchain networks
- **Transaction System**: Reward claiming with validator voting
- **Real-time Updates**: Live transaction monitoring
- **CLI Interface**: Terminal-style logs for node runners

### Roles Overview

#### 👛 Wallet User

- View balance and transaction history
- Claim rewards (subject to validator approval)
- Monitor transaction status with voting progress

#### 🖥 Node Runner

- Real-time CLI view of network activity
- Monitor transaction logs and network health
- View network statistics

#### 🧑‍⚖️ Validator

- Vote YES/NO on pending transactions
- View voting progress and consensus requirements
- 51%+1 majority rule for transaction approval

#### 👑 Admin

- Create new networks with custom parameters
- Manage network settings and limits
- View network statistics and user activity

## Quick Start

1. **Clone the repository**

   ```bash
   git clone <repo-url>
   cd blockchain-simulator
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Setup Supabase**
   - Create a new Supabase project
   - Run the SQL schema from the database artifact
   - Copy your project URL and anon key to `.env`

4. **Configure environment**

   ```bash
   cp .env.example .env
   # Edit .env with your Supabase credentials
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

## Database Schema

The app uses the following main tables:

- `networks` - Blockchain network configurations
- `user_networks` - User memberships and roles
- `transactions` - Transaction records with voting
- `votes` - Validator votes on transactions
- `transaction_logs` - Network activity logs
- `user_profiles` - Extended user information

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   SvelteKit     │◄──►│    Supabase     │◄──►│   PostgreSQL    │
│   Frontend      │    │   Auth & API    │    │    Database     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │
        ▼
┌─────────────────┐
│  Real-time      │
│  Subscriptions  │
└─────────────────┘
```

## Key Components

### Authentication (`/login`)

- Email/password authentication via Supabase
- Automatic user profile creation

### Role Selection (`/select-role`)

- Choose between 4 different user roles
- Each role has different capabilities

### Network Selection (`/select-network`)

- View available networks with stats
- Join networks based on selected role

### Dashboards (`/dashboard`)

- **Wallet**: Claim rewards, view transaction history
- **Node**: Real-time terminal logs, network monitoring
- **Validator**: Vote on pending transactions
- **Admin**: Network management (shares node view)

### Admin Panel (`/admin`)

- Create new networks
- Configure network parameters
- View network statistics

## Development Notes

### Real-time Features

- Uses Supabase real-time subscriptions
- Automatic updates for transactions and votes
- Live network activity monitoring

### Security

- Row Level Security (RLS) policies
- User can only access their own data
- Role-based permissions

### Database Triggers

- Automatic vote counting
- Transaction status updates
- Balance updates on approval
- Activity logging

## Deployment

1. **Build for production**

   ```bash
   npm run build
   ```

2. **Preview build**

   ```bash
   npm run preview
   ```

3. **Deploy** to your preferred hosting platform (Vercel, Netlify, etc.)

## License

MIT
