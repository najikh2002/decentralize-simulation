<!-- src/routes/dashboard/+page.svelte -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import { user, currentNetwork, currentUserNetwork } from '$lib/stores';
	import { getUserNetwork, getNetworks } from '$lib/utils/database';
	import WalletDashboard from './WalletDashboard.svelte';
	import NodeDashboard from './NodeDashboard.svelte';
	import ValidatorDashboard from './ValidatorDashboard.svelte';
	import { signOut } from '$lib/utils/auth';

	let loading = true;

	onMount(async () => {
		if (!$user) {
			goto('/login');
			return;
		}

		const networkId = $page.url.searchParams.get('network');
		if (!networkId) {
			goto('/select-role');
			return;
		}

		try {
			// Get user's network membership
			const userNetwork = await getUserNetwork(networkId);
			if (!userNetwork) {
				goto('/select-role');
				return;
			}

			// Get network details
			const networks = await getNetworks();
			const network = networks.find((n) => n.id === networkId);
			if (!network) {
				goto('/select-role');
				return;
			}

			currentNetwork.set(network);
			currentUserNetwork.set(userNetwork);
		} catch (error) {
			console.error('Error loading dashboard:', error);
			goto('/select-role');
		} finally {
			loading = false;
		}
	});

	function getRoleComponent(role: string) {
		const components = {
			wallet: WalletDashboard,
			node: NodeDashboard,
			validator: ValidatorDashboard,
			admin: NodeDashboard // Admin uses same as node for now
		};
		return components[role as keyof typeof components] || WalletDashboard;
	}

	function getRoleEmoji(role: string) {
		const emojis = { wallet: '👛', node: '🖥', validator: '🧑‍⚖️', admin: '👑' };
		return emojis[role as keyof typeof emojis] || '👤';
	}
</script>

{#if loading}
	<div class="flex min-h-screen items-center justify-center bg-gray-900">
		<div class="text-xl text-white">Loading dashboard...</div>
	</div>
{:else if $currentNetwork && $currentUserNetwork}
	<div class="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900">
		<!-- Header -->
		<header class="border-b border-gray-700 bg-gray-800 p-4">
			<div class="mx-auto flex max-w-6xl items-center justify-between">
				<div>
					<h1 class="text-2xl font-bold text-white">
						{getRoleEmoji($currentUserNetwork.role)}
						{$currentUserNetwork.role.toUpperCase()} Dashboard
					</h1>
					<p class="text-gray-300">
						Network: <span class="text-blue-400">{$currentNetwork.name}</span>
					</p>
				</div>
				<div class="flex items-center space-x-4">
					<div class="text-right">
						<div class="font-medium text-white">Balance: {$currentUserNetwork.balance} tokens</div>
						<div class="text-sm text-green-400">🟢 Online</div>
					</div>
					<button
						on:click={signOut}
						class="rounded-md bg-red-600 px-4 py-2 font-medium text-white transition-colors hover:bg-red-700"
					>
						Sign Out
					</button>
				</div>
			</div>
		</header>

		<!-- Dashboard Content -->
		<main class="p-8">
			<svelte:component this={getRoleComponent($currentUserNetwork.role)} />
		</main>
	</div>
{/if}
