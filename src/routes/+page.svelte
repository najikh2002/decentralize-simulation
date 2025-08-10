<script lang="ts">
	// src/routes/+page.svelte
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { user } from '$lib/stores';

	onMount(() => {
		if ($user) {
			goto('/select-role');
		} else {
			goto('/login');
		}
	});
</script>

<div
	class="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-900 to-purple-900"
>
	<div class="text-center">
		<div class="mb-4 text-6xl">🧱</div>
		<h1 class="mb-2 text-4xl font-bold text-white">Blockchain Simulator</h1>
		<p class="text-gray-300">Loading...</p>
	</div>
</div>
