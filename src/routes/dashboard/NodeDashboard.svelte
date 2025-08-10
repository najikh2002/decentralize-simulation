<!-- src/routes/dashboard/NodeDashboard.svelte -->
<script lang="ts">
	import { currentNetwork } from '$lib/stores';
	import { onMount } from 'svelte';
	import { supabase } from '$lib/supabaseClient';

	let logs: any[] = [];
	let isStreaming = true;

	onMount(() => {
		loadLogs();

		// Subscribe to new logs
		const subscription = supabase
			.channel('node_logs')
			.on(
				'postgres_changes',
				{
					event: 'INSERT',
					schema: 'public',
					table: 'transaction_logs',
					filter: `network_id=eq.${$currentNetwork?.id}`
				},
				(payload) => {
					logs = [payload.new, ...logs].slice(0, 50);
				}
			)
			.subscribe();

		return () => subscription.unsubscribe();
	});

	async function loadLogs() {
		if (!$currentNetwork) return;

		const { data } = await supabase
			.from('transaction_logs')
			.select('*')
			.eq('network_id', $currentNetwork.id)
			.order('created_at', { ascending: false })
			.limit(50);

		logs = data || [];
	}

	function getLogColor(logType: string) {
		const colors = {
			transaction_created: 'text-blue-400',
			transaction_approved: 'text-green-400',
			transaction_rejected: 'text-red-400',
			vote_cast: 'text-yellow-400'
		};
		return colors[logType as keyof typeof colors] || 'text-gray-300';
	}

	function getLogIcon(logType: string) {
		const icons = {
			transaction_created: '📝',
			transaction_approved: '✅',
			transaction_rejected: '❌',
			vote_cast: '🗳️'
		};
		return icons[logType as keyof typeof icons] || '📄';
	}
</script>

<div class="mx-auto max-w-6xl">
	<div class="rounded-lg border border-gray-600 bg-gray-800">
		<!-- CLI Header -->
		<div
			class="flex items-center justify-between rounded-t-lg border-b border-gray-600 bg-gray-900 px-4 py-3"
		>
			<div class="flex items-center space-x-2">
				<div class="h-3 w-3 rounded-full bg-red-500"></div>
				<div class="h-3 w-3 rounded-full bg-yellow-500"></div>
				<div class="h-3 w-3 rounded-full bg-green-500"></div>
				<span class="ml-4 font-mono text-gray-300">
					🖥️ Node Terminal - {$currentNetwork?.name}
				</span>
			</div>
			<div class="flex items-center space-x-2">
				<div class="h-2 w-2 animate-pulse rounded-full bg-green-400"></div>
				<span class="text-sm text-green-400">Live Monitoring</span>
			</div>
		</div>

		<!-- CLI Content -->
		<div class="max-h-96 overflow-y-auto bg-black p-4 font-mono text-sm">
			<div class="mb-2 text-green-400">
				$ blockchain-node --network={$currentNetwork?.name} --monitor
			</div>
			<div class="mb-4 text-gray-400">
				[INFO] Node started successfully. Monitoring network activity...
			</div>

			{#if logs.length === 0}
				<div class="text-gray-500">
					[INFO] Waiting for network activity...
					<span class="animate-pulse">_</span>
				</div>
			{:else}
				{#each logs as log}
					<div class="mb-1 {getLogColor(log.log_type)}">
						<span class="text-gray-500">
							[{new Date(log.created_at).toLocaleTimeString()}]
						</span>
						{getLogIcon(log.log_type)}
						{log.message}
					</div>
				{/each}
			{/if}

			<!-- Cursor -->
			<div class="mt-2 text-green-400">
				$ <span class="animate-pulse">_</span>
			</div>
		</div>
	</div>

	<!-- Network Stats -->
	<div class="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
		<div class="rounded-lg border border-gray-600 bg-gray-800 p-6">
			<h3 class="mb-2 text-lg font-bold text-white">📊 Network Health</h3>
			<div class="text-2xl font-bold text-green-400">98.5%</div>
			<div class="text-sm text-gray-400">Uptime</div>
		</div>

		<div class="rounded-lg border border-gray-600 bg-gray-800 p-6">
			<h3 class="mb-2 text-lg font-bold text-white">⚡ Transactions/min</h3>
			<div class="text-2xl font-bold text-blue-400">{logs.length}</div>
			<div class="text-sm text-gray-400">Last hour</div>
		</div>

		<div class="rounded-lg border border-gray-600 bg-gray-800 p-6">
			<h3 class="mb-2 text-lg font-bold text-white">🔄 Block Height</h3>
			<div class="text-2xl font-bold text-purple-400">1,247</div>
			<div class="text-sm text-gray-400">Latest block</div>
		</div>
	</div>
</div>
