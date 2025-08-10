<!-- src/routes/select-network/+page.svelte -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { user } from '$lib/stores';
	import { getNetworks, joinNetwork, getUserNetwork, getNetworkStats } from '$lib/utils/database';
	import type { Network } from '$lib/supabaseClient';

	let selectedRole = '';
	let networks: Network[] = [];
	let networkStats: { [key: string]: any } = {};
	let loading = false;

	onMount(async () => {
		if (!$user) {
			goto('/login');
			return;
		}

		selectedRole = $page.url.searchParams.get('role') || '';
		if (!selectedRole) {
			goto('/select-role');
			return;
		}

		await loadNetworks();
	});

	async function loadNetworks() {
		try {
			networks = await getNetworks();

			// Load stats for each network
			for (const network of networks) {
				networkStats[network.id] = await getNetworkStats(network.id);
			}
			networkStats = networkStats; // Trigger reactivity
		} catch (error) {
			console.error('Error loading networks:', error);
		}
	}

	async function handleJoinNetwork(networkId: string) {
		if (loading) return;
		loading = true;

		try {
			// Check if already joined
			const existingMembership = await getUserNetwork(networkId);
			if (existingMembership) {
				goto(`/dashboard?network=${networkId}`);
				return;
			}

			await joinNetwork(networkId, selectedRole);
			goto(`/dashboard?network=${networkId}`);
		} catch (error: any) {
			alert(`Error joining network: ${error.message}`);
		} finally {
			loading = false;
		}
	}

	function getRoleEmoji(role: string) {
		const emojis = { wallet: '👛', node: '🖥', validator: '🧑‍⚖️', admin: '👑' };
		return emojis[role as keyof typeof emojis] || '👤';
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-gray-900 to-purple-900 p-8">
	<div class="mx-auto max-w-6xl">
		<div class="mb-12 text-center">
			<h1 class="mb-2 text-4xl font-bold text-white">Select Network</h1>
			<p class="mb-4 text-gray-300">
				You're joining as: <span class="font-semibold text-blue-400">
					{getRoleEmoji(selectedRole)}
					{selectedRole.toUpperCase()}
				</span>
			</p>
			<button on:click={() => goto('/select-role')} class="text-blue-400 hover:text-blue-300">
				← Change Role
			</button>
		</div>

		<div class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
			{#each networks as network}
				{@const stats = networkStats[network.id]}
				<div class="rounded-lg border border-gray-600 bg-gray-800 p-6">
					<h3 class="mb-2 text-xl font-bold text-white">{network.name}</h3>
					<p class="mb-4 text-sm text-gray-300">{network.description}</p>

					<div class="mb-4 space-y-2 text-sm">
						<div class="flex justify-between">
							<span class="text-gray-400">Default Balance:</span>
							<span class="text-white">{network.default_balance} tokens</span>
						</div>
						<div class="flex justify-between">
							<span class="text-gray-400">Transaction Fee:</span>
							<span class="text-white">{network.transaction_fee} tokens</span>
						</div>
					</div>

					{#if stats}
						<div class="mb-4 border-t border-gray-600 pt-4">
							<h4 class="mb-2 font-medium text-white">Network Stats</h4>
							<div class="grid grid-cols-2 gap-2 text-xs">
								<div class="flex justify-between">
									<span class="text-gray-400">👛 Wallets:</span>
									<span class="text-white">{stats.wallets}</span>
								</div>
								<div class="flex justify-between">
									<span class="text-gray-400">🖥 Nodes:</span>
									<span class="text-white">{stats.nodes}</span>
								</div>
								<div class="flex justify-between">
									<span class="text-gray-400">🧑‍⚖️ Validators:</span>
									<span class="text-white">{stats.validators}</span>
								</div>
								<div class="flex justify-between">
									<span class="text-gray-400">🟢 Online:</span>
									<span class="text-green-400">{stats.online}</span>
								</div>
							</div>
						</div>
					{/if}

					<button
						on:click={() => handleJoinNetwork(network.id)}
						disabled={loading}
						class="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
					>
						{loading ? 'Joining...' : 'Join Network'}
					</button>
				</div>
			{/each}
		</div>

		{#if selectedRole === 'admin'}
			<div class="mt-8 text-center">
				<button
					on:click={() => goto('/admin')}
					class="rounded-md bg-purple-600 px-6 py-2 font-medium text-white transition-colors hover:bg-purple-700"
				>
					👑 Create New Network
				</button>
			</div>
		{/if}
	</div>
</div>
