<!-- src/routes/dashboard/WalletDashboard.svelte -->
<script lang="ts">
	import { currentNetwork, currentUserNetwork } from '$lib/stores';
	import { claimReward } from '$lib/utils/database';
	import { supabase } from '$lib/supabaseClient';
	import { onMount } from 'svelte';
	import type { Transaction } from '$lib/supabaseClient';

	let transactions: Transaction[] = [];
	let loading = false;
	let claimAmount = 10;

	onMount(() => {
		loadTransactions();

		// Subscribe to transaction updates
		const subscription = supabase
			.channel('wallet_transactions')
			.on(
				'postgres_changes',
				{
					event: '*',
					schema: 'public',
					table: 'transactions',
					filter: `network_id=eq.${$currentNetwork?.id}`
				},
				() => loadTransactions()
			)
			.subscribe();

		return () => subscription.unsubscribe();
	});

	async function loadTransactions() {
		if (!$currentNetwork || !$currentUserNetwork) return;

		const { data } = await supabase
			.from('transactions')
			.select('*')
			.eq('network_id', $currentNetwork.id)
			.eq('from_user_id', $currentUserNetwork.user_id)
			.order('created_at', { ascending: false })
			.limit(10);

		transactions = data || [];
	}

	async function handleClaimReward() {
		if (loading || !$currentNetwork) return;
		loading = true;

		try {
			await claimReward($currentNetwork.id, claimAmount);
			loadTransactions();
			alert('Reward claim submitted! Waiting for validator approval.');
		} catch (error: any) {
			alert(`Error: ${error.message}`);
		} finally {
			loading = false;
		}
	}

	function getStatusColor(status: string) {
		const colors = {
			pending: 'text-yellow-400',
			approved: 'text-green-400',
			rejected: 'text-red-400'
		};
		return colors[status as keyof typeof colors] || 'text-gray-400';
	}

	function getStatusEmoji(status: string) {
		const emojis = {
			pending: '⏳',
			approved: '✅',
			rejected: '❌'
		};
		return emojis[status as keyof typeof emojis] || '❓';
	}
</script>

<div class="mx-auto max-w-4xl space-y-8">
	<!-- Claim Reward Section -->
	<div class="rounded-lg border border-gray-600 bg-gray-800 p-6">
		<h2 class="mb-4 text-2xl font-bold text-white">💰 Claim Rewards</h2>
		<p class="mb-6 text-gray-300">
			Submit a reward claim that will be voted on by network validators
		</p>

		<div class="flex items-center space-x-4">
			<div>
				<label for="amount" class="mb-1 block text-sm font-medium text-gray-300">
					Amount (tokens)
				</label>
				<input
					id="amount"
					type="number"
					bind:value={claimAmount}
					min="1"
					max="1000"
					class="rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<div class="pt-6">
				<button
					on:click={handleClaimReward}
					disabled={loading}
					class="rounded-md bg-green-600 px-6 py-2 font-medium text-white transition-colors hover:bg-green-700 disabled:opacity-50"
				>
					{loading ? 'Claiming...' : 'Claim Reward'}
				</button>
			</div>
		</div>
	</div>

	<!-- Transaction History -->
	<div class="rounded-lg border border-gray-600 bg-gray-800 p-6">
		<h2 class="mb-4 text-2xl font-bold text-white">📝 Transaction History</h2>

		{#if transactions.length === 0}
			<p class="text-gray-400">No transactions yet. Start by claiming your first reward!</p>
		{:else}
			<div class="space-y-3">
				{#each transactions as tx}
					<div class="rounded-lg border border-gray-600 bg-gray-700 p-4">
						<div class="flex items-start justify-between">
							<div>
								<div class="font-medium text-white">
									Reward Claim: {tx.amount} tokens
								</div>
								<div class="text-sm text-gray-400">
									{new Date(tx.created_at).toLocaleString()}
								</div>
								{#if tx.status === 'pending'}
									<div class="mt-1 text-sm text-gray-300">
										Votes: {tx.current_yes_votes} ✅ / {tx.current_no_votes} ❌ (Need: {Math.floor(
											(tx.required_votes || 0) / 2
										) + 1})
									</div>
								{/if}
							</div>
							<div class="text-right">
								<div class="{getStatusColor(tx.status)} font-medium">
									{getStatusEmoji(tx.status)}
									{tx.status.toUpperCase()}
								</div>
								{#if tx.completed_at}
									<div class="text-sm text-gray-400">
										{new Date(tx.completed_at).toLocaleString()}
									</div>
								{/if}
							</div>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>
