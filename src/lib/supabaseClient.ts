// src/lib/supabaseClient.ts
import { createClient } from '@supabase/supabase-js';
import { PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY } from '$env/static/public';

export const supabase = createClient(PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY);

// Types
export interface Network {
	id: string;
	name: string;
	description: string;
	default_balance: number;
	transaction_fee: number;
	max_validators: number;
	max_nodes: number;
	max_wallets: number;
	created_at: string;
	is_active: boolean;
}

export interface UserNetwork {
	id: string;
	user_id: string;
	network_id: string;
	role: 'wallet' | 'node' | 'validator' | 'admin';
	balance: number;
	is_online: boolean;
	last_seen: string;
	joined_at: string;
}

export interface Transaction {
	id: string;
	network_id: string;
	from_user_id: string;
	to_user_id: string;
	amount: number;
	transaction_type: string;
	status: 'pending' | 'approved' | 'rejected';
	required_votes: number;
	current_yes_votes: number;
	current_no_votes: number;
	created_at: string;
	completed_at?: string;
}

export interface Vote {
	id: string;
	transaction_id: string;
	validator_id: string;
	network_id: string;
	vote_type: 'yes' | 'no';
	voted_at: string;
}
