<!-- src/routes/dashboard/ValidatorDashboard.svelte -->
<script lang="ts">
	import { currentNetwork, currentUserNetwork } from '$lib/stores';
	import { getPendingTransactions, voteTransaction } from '$lib/utils/database';
	import { supabase } from '$lib/supabaseClient';
	import { onMount } from 'svelte';
	import type { Transaction } from '$lib/supabaseClient';

	let pendingTransactions: Transaction[] = [];
	let loading = false;
	let votingLoading: { [key: string]: boolean } = {};

	onMount(() => {
		loadPendingTransactions();

		// Subscribe to transaction updates
		const subscription = supabase
			.channel('validator_transactions')
			.on(
				'postgres_changes',
				{
					event: '*',
					schema: 'public',
					table: 'transactions',
					filter: `network_id=eq.${$currentNetwork?.id}`
				},
				() => loadPendingTransactions()
			)
			.subscribe();

		return () => subscription.unsubscribe();
	});

	async function loadPendingTransactions() {
		if (!$currentNetwork) return;

		try {
			pendingTransactions = await getPendingTransactions($currentNetwork.id);
		} catch (error) {
			console.error('Error loading transactions:', error);
		}
	}

	async function handleVote(transactionId: string, voteType: 'yes' | 'no') {
		if (!$currentNetwork || votingLoading[transactionId]) return;

		votingLoading[transactionId] = true;
		votingLoading = votingLoading; // Trigger reactivity

		try {
			await voteTransaction(transactionId, $currentNetwork.id, voteType);
			await loadPendingTransactions();
			alert(`Vote ${voteType.toUpperCase()} submitted successfully!`);
		} catch (error: any) {
			if (error.message.includes('duplicate key')) {
				alert('You have already voted on this transaction!');
			} else {
				alert(`Error voting: ${error.message}`);
			}
		} finally {
			votingLoading[transactionId] = false;
			votingLoading = votingLoading;
		}
	}

	function getProgressPercentage(tx: Transaction) {
		if (!tx.required_votes) return 0;
		return Math.round((tx.current_yes_votes / Math.ceil(tx.required_votes / 2)) * 100);
	}
</script>

<div class="mx-auto max-w-6xl space-y-8">
	<!-- Validator Info -->
	<div class="rounded-lg border border-gray-600 bg-gray-800 p-6">
		<h2 class="mb-4 text-2xl font-bold text-white">🧑‍⚖️ Validator Dashboard</h2>
		<div class="grid grid-cols-1 gap-6 md:grid-cols-3">
			<div>
				<div class="text-sm text-gray-400">Voting Power</div>
				<div class="text-xl font-bold text-white">1 Vote</div>
			</div>
			<div>
				<div class="text-sm text-gray-400">Pending Votes</div>
				<div class="text-xl font-bold text-yellow-400">{pendingTransactions.length}</div>
			</div>
			<div>
				<div class="text-sm text-gray-400">Network Consensus</div>
				<div class="text-xl font-bold text-green-400">51% + 1</div>
			</div>
		</div>
	</div>

	<!-- Pending Transactions -->
	<div class="rounded-lg border border-gray-600 bg-gray-800 p-6">
		<h2 class="mb-6 text-2xl font-bold text-white">🗳️ Pending Transactions</h2>

		{#if pendingTransactions.length === 0}
			<div class="py-12 text-center">
				<div class="mb-4 text-6xl">🎉</div>
				<div class="text-lg text-gray-400">No pending transactions to vote on!</div>
				<div class="text-sm text-gray-500">All caught up with validation duties.</div>
			</div>
		{:else}
			<div class="space-y-4">
				{#each pendingTransactions as tx}
					<div class="rounded-lg border border-gray-600 bg-gray-700 p-6">
						<div class="mb-4 flex items-start justify-between">
							<div>
								<h3 class="text-lg font-bold text-white">
									Reward Claim: {tx.amount} tokens
								</h3>
								<div class="text-sm text-gray-400">
									Submitted: {new Date(tx.created_at).toLocaleString()}
								</div>
								<div class="text-sm text-gray-400">
									Transaction ID: {tx.id.slice(0, 8)}...
								</div>
							</div>
							<div class="text-right">
								<div class="font-medium text-white">
									Votes: {tx.current_yes_votes} ✅ / {tx.current_no_votes} ❌
								</div>
								<div class="text-sm text-gray-400">
									Required: {Math.ceil((tx.required_votes || 0) / 2)} of {tx.required_votes}
								</div>
							</div>
						</div>

						<!-- Voting Progress -->
						<div class="mb-4">
							<div class="mb-1 flex justify-between text-sm text-gray-400">
								<span>Approval Progress</span>
								<span>{getProgressPercentage(tx)}%</span>
							</div>
							<div class="h-2 w-full rounded-full bg-gray-600">
								<div
									class="h-2 rounded-full bg-green-500 transition-all duration-300"
									style="width: {Math.min(getProgressPercentage(tx), 100)}%"
								></div>
							</div>
						</div>

						<!-- Vote Buttons -->
						<div class="flex space-x-4">
							<button
								on:click={() => handleVote(tx.id, 'yes')}
								disabled={votingLoading[tx.id]}
								class="flex-1 rounded-md bg-green-600 px-4 py-2 font-medium text-white transition-colors hover:bg-green-700 disabled:opacity-50"
							>
								{votingLoading[tx.id] ? 'Voting...' : '✅ Approve'}
							</button>
							<button
								on:click={() => handleVote(tx.id, 'no')}
								disabled={votingLoading[tx.id]}
								class="flex-1 rounded-md bg-red-600 px-4 py-2 font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
							>
								{votingLoading[tx.id] ? 'Voting...' : '❌ Reject'}
							</button>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>
