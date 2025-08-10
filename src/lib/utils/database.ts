// src/lib/utils/database.ts
import { supabase } from '../supabaseClient';
import type { Network, UserNetwork, Transaction } from '../supabaseClient';

export async function getNetworks() {
	const { data, error } = await supabase
		.from('networks')
		.select('*')
		.eq('is_active', true)
		.order('created_at', { ascending: false });

	if (error) throw error;
	return data as Network[];
}

export async function createNetwork(network: Partial<Network>) {
	const { data, error } = await supabase.from('networks').insert([network]).select().single();

	if (error) throw error;
	return data as Network;
}

export async function joinNetwork(networkId: string, role: string) {
	const {
		data: { user }
	} = await supabase.auth.getUser();
	if (!user) throw new Error('Not authenticated');

	// Get network default balance
	const { data: network } = await supabase
		.from('networks')
		.select('default_balance')
		.eq('id', networkId)
		.single();

	const { data, error } = await supabase
		.from('user_networks')
		.insert([
			{
				user_id: user.id,
				network_id: networkId,
				role,
				balance: network?.default_balance || 0,
				is_online: true
			}
		])
		.select()
		.single();

	if (error) throw error;
	return data as UserNetwork;
}

export async function getUserNetwork(networkId: string) {
	const {
		data: { user }
	} = await supabase.auth.getUser();
	if (!user) return null;

	const { data, error } = await supabase
		.from('user_networks')
		.select('*')
		.eq('user_id', user.id)
		.eq('network_id', networkId)
		.single();

	if (error) return null;
	return data as UserNetwork;
}

export async function getNetworkStats(networkId: string) {
	const { data, error } = await supabase
		.from('user_networks')
		.select('role, is_online')
		.eq('network_id', networkId);

	if (error) throw error;

	const stats = {
		total: data.length,
		online: data.filter((u) => u.is_online).length,
		wallets: data.filter((u) => u.role === 'wallet').length,
		nodes: data.filter((u) => u.role === 'node').length,
		validators: data.filter((u) => u.role === 'validator').length,
		admins: data.filter((u) => u.role === 'admin').length
	};

	return stats;
}

export async function claimReward(networkId: string, amount: number) {
	const {
		data: { user }
	} = await supabase.auth.getUser();
	if (!user) throw new Error('Not authenticated');

	const { data, error } = await supabase
		.from('transactions')
		.insert([
			{
				network_id: networkId,
				from_user_id: user.id,
				to_user_id: user.id,
				amount,
				transaction_type: 'reward_claim'
			}
		])
		.select()
		.single();

	if (error) throw error;
	return data as Transaction;
}

export async function getPendingTransactions(networkId: string) {
	const { data, error } = await supabase
		.from('transactions')
		.select('*')
		.eq('network_id', networkId)
		.eq('status', 'pending')
		.order('created_at', { ascending: true });

	if (error) throw error;
	return data as Transaction[];
}

export async function voteTransaction(
	transactionId: string,
	networkId: string,
	voteType: 'yes' | 'no'
) {
	const {
		data: { user }
	} = await supabase.auth.getUser();
	if (!user) throw new Error('Not authenticated');

	const { data, error } = await supabase
		.from('votes')
		.insert([
			{
				transaction_id: transactionId,
				validator_id: user.id,
				network_id: networkId,
				vote_type: voteType
			}
		])
		.select()
		.single();

	if (error) throw error;
	return data;
}

export async function getTransactionLogs(networkId: string) {
	const { data, error } = await supabase
		.from('transaction_logs')
		.select('*')
		.eq('network_id', networkId)
		.order('created_at', { ascending: false })
		.limit(50);

	if (error) throw error;
	return data;
}
