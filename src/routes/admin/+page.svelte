<!-- src/routes/admin/+page.svelte -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { user } from '$lib/stores';
	import { createNetwork, getNetworks, getNetworkStats } from '$lib/utils/database';
	import type { Network } from '$lib/supabaseClient';

	let networks: Network[] = [];
	let networkStats: { [key: string]: any } = {};
	let loading = false;

	// New network form
	let newNetwork = {
		name: '',
		description: '',
		default_balance: 1000,
		transaction_fee: 1,
		max_validators: 10,
		max_nodes: 50,
		max_wallets: 100
	};

	onMount(async () => {
		if (!$user) {
			goto('/login');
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

	async function handleCreateNetwork() {
		if (loading) return;
		loading = true;

		try {
			await createNetwork({
				...newNetwork,
				created_by: $user?.id
			});

			// Reset form
			newNetwork = {
				name: '',
				description: '',
				default_balance: 1000,
				transaction_fee: 1,
				max_validators: 10,
				max_nodes: 50,
				max_wallets: 100
			};

			await loadNetworks();
			alert('Network created successfully!');
		} catch (error: any) {
			alert(`Error creating network: ${error.message}`);
		} finally {
			loading = false;
		}
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-gray-900 to-purple-900 p-8">
	<div class="mx-auto max-w-6xl">
		<div class="mb-8 flex items-center justify-between">
			<h1 class="text-4xl font-bold text-white">👑 Admin Dashboard</h1>
			<button on:click={() => goto('/select-role')} class="text-blue-400 hover:text-blue-300">
				← Back to Role Selection
			</button>
		</div>

		<!-- Create Network Form -->
		<div class="mb-8 rounded-lg border border-gray-600 bg-gray-800 p-6">
			<h2 class="mb-6 text-2xl font-bold text-white">🌐 Create New Network</h2>

			<form on:submit|preventDefault={handleCreateNetwork} class="space-y-4">
				<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div>
						<label for="name" class="mb-1 block text-sm font-medium text-gray-300">
							Network Name *
						</label>
						<input
							id="name"
							type="text"
							bind:value={newNetwork.name}
							required
							class="w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
							placeholder="e.g., MainNet Alpha"
						/>
					</div>

					<div>
						<label for="default_balance" class="mb-1 block text-sm font-medium text-gray-300">
							Default Balance (tokens)
						</label>
						<input
							id="default_balance"
							type="number"
							bind:value={newNetwork.default_balance}
							min="1"
							class="w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
						/>
					</div>

					<div>
						<label for="transaction_fee" class="mb-1 block text-sm font-medium text-gray-300">
							Transaction Fee (tokens)
						</label>
						<input
							id="transaction_fee"
							type="number"
							bind:value={newNetwork.transaction_fee}
							min="0"
							step="0.01"
							class="w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
						/>
					</div>

					<div>
						<label for="max_validators" class="mb-1 block text-sm font-medium text-gray-300">
							Max Validators
						</label>
						<input
							id="max_validators"
							type="number"
							bind:value={newNetwork.max_validators}
							min="1"
							class="w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
						/>
					</div>
				</div>

				<div>
					<label for="description" class="mb-1 block text-sm font-medium text-gray-300">
						Description
					</label>
					<textarea
						id="description"
						bind:value={newNetwork.description}
						rows="3"
						class="w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
						placeholder="Describe your network..."
					></textarea>
				</div>

				<button
					type="submit"
					disabled={loading || !newNetwork.name}
					class="rounded-md bg-blue-600 px-6 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
				>
					{loading ? 'Creating...' : '🚀 Create Network'}
				</button>
			</form>
		</div>

		<!-- Existing Networks -->
		<div class="rounded-lg border border-gray-600 bg-gray-800 p-6">
			<h2 class="mb-6 text-2xl font-bold text-white">📊 Network Management</h2>

			{#if networks.length === 0}
				<p class="text-gray-400">No networks created yet. Create your first network above!</p>
			{:else}
				<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
					{#each networks as network}
						{@const stats = networkStats[network.id]}
						<div class="rounded-lg border border-gray-600 bg-gray-700 p-6">
							<div class="mb-4 flex items-start justify-between">
								<div>
									<h3 class="text-xl font-bold text-white">{network.name}</h3>
									<p class="text-sm text-gray-300">{network.description}</p>
									<p class="mt-1 text-xs text-gray-400">
										Created: {new Date(network.created_at).toLocaleDateString()}
									</p>
								</div>
								<div class="text-right">
									<div class="font-medium text-green-400">
										{network.is_active ? '🟢 Active' : '🔴 Inactive'}
									</div>
								</div>
							</div>

							<!-- Network Config -->
							<div class="mb-4 grid grid-cols-2 gap-3 text-sm">
								<div class="flex justify-between">
									<span class="text-gray-400">Default Balance:</span>
									<span class="text-white">{network.default_balance}</span>
								</div>
								<div class="flex justify-between">
									<span class="text-gray-400">TX Fee:</span>
									<span class="text-white">{network.transaction_fee}</span>
								</div>
								<div class="flex justify-between">
									<span class="text-gray-400">Max Validators:</span>
									<span class="text-white">{network.max_validators}</span>
								</div>
								<div class="flex justify-between">
									<span class="text-gray-400">Max Nodes:</span>
									<span class="text-white">{network.max_nodes}</span>
								</div>
							</div>

							{#if stats}
								<div class="border-t border-gray-600 pt-4">
									<h4 class="mb-3 font-medium text-white">Current Stats</h4>
									<div class="grid grid-cols-2 gap-3 text-sm">
										<div class="rounded bg-gray-600 p-2">
											<div class="text-gray-300">👛 Wallets</div>
											<div class="font-bold text-white">{stats.wallets}</div>
										</div>
										<div class="rounded bg-gray-600 p-2">
											<div class="text-gray-300">🖥 Nodes</div>
											<div class="font-bold text-white">{stats.nodes}</div>
										</div>
										<div class="rounded bg-gray-600 p-2">
											<div class="text-gray-300">🧑‍⚖️ Validators</div>
											<div class="font-bold text-white">{stats.validators}</div>
										</div>
										<div class="rounded bg-gray-600 p-2">
											<div class="text-gray-300">🟢 Online</div>
											<div class="font-bold text-green-400">{stats.online}/{stats.total}</div>
										</div>
									</div>
								</div>
							{/if}
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</div>
