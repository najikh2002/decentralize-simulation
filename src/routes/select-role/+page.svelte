<!-- src/routes/select-role/+page.svelte -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { user } from '$lib/stores';
	import { onMount } from 'svelte';

	onMount(() => {
		if (!$user) {
			goto('/login');
		}
	});

	const roles = [
		{
			id: 'wallet',
			name: '👛 Wallet User',
			description: 'Create transactions and claim rewards'
		},
		{
			id: 'node',
			name: '🖥 Node Runner',
			description: 'Monitor network transactions and logs'
		},
		{
			id: 'validator',
			name: '🧑‍⚖️ Validator',
			description: 'Vote on pending transactions'
		},
		{
			id: 'admin',
			name: '👑 Admin',
			description: 'Manage networks and system settings'
		}
	];

	function selectRole(roleId: string) {
		goto(`/select-network?role=${roleId}`);
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-gray-900 to-blue-900 p-8">
	<div class="mx-auto max-w-4xl">
		<h1 class="mb-2 text-center text-4xl font-bold text-white">Select Your Role</h1>
		<p class="mb-12 text-center text-gray-300">
			Choose how you want to participate in the blockchain network
		</p>

		<div class="grid grid-cols-1 gap-6 md:grid-cols-2">
			{#each roles as role}
				<div
					class="cursor-pointer rounded-lg border border-gray-600 bg-gray-800 p-6 transition-all duration-300 hover:scale-105 hover:border-blue-500 hover:bg-gray-700"
					on:click={() => selectRole(role.id)}
					role="button"
					tabindex="0"
					on:keydown={(e) => e.key === 'Enter' && selectRole(role.id)}
				>
					<div class="mb-4 text-center text-4xl">
						{role.name.split(' ')[0]}
					</div>
					<h3 class="mb-2 text-center text-xl font-semibold text-white">
						{role.name.split(' ').slice(1).join(' ')}
					</h3>
					<p class="text-center text-gray-300">
						{role.description}
					</p>
				</div>
			{/each}
		</div>

		<div class="mt-12 text-center">
			<button on:click={() => goto('/login')} class="text-blue-400 hover:text-blue-300">
				← Back to Login
			</button>
		</div>
	</div>
</div>
