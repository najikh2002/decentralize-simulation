<script lang="ts">
	//src/routes/login/+page.svelte
	import { signIn, signUp } from '$lib/utils/auth';
	import { goto } from '$app/navigation';
	import { user } from '$lib/stores';

	let email = '';
	let password = '';
	let username = '';
	let isSignUp = false;
	let loading = false;
	let error = '';

	$: if ($user) {
		goto('/select-role');
	}

	async function handleSubmit() {
		if (loading) return;
		loading = true;
		error = '';

		try {
			if (isSignUp) {
				await signUp(email, password, username);
				alert('Check your email for verification link!');
			} else {
				await signIn(email, password);
				goto('/select-role');
			}
		} catch (err: any) {
			error = err.message;
		} finally {
			loading = false;
		}
	}
</script>

<div
	class="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-900 to-purple-900"
>
	<div class="w-full max-w-md rounded-lg bg-gray-800 p-8 shadow-xl">
		<h1 class="mb-8 text-center text-3xl font-bold text-white">🧱 Blockchain Simulator</h1>

		<form on:submit|preventDefault={handleSubmit} class="space-y-4">
			{#if isSignUp}
				<div>
					<label for="username" class="mb-1 block text-sm font-medium text-gray-300">
						Username
					</label>
					<input
						id="username"
						type="text"
						bind:value={username}
						required
						class="w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
				</div>
			{/if}

			<div>
				<label for="email" class="mb-1 block text-sm font-medium text-gray-300"> Email </label>
				<input
					id="email"
					type="email"
					bind:value={email}
					required
					class="w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>

			<div>
				<label for="password" class="mb-1 block text-sm font-medium text-gray-300">
					Password
				</label>
				<input
					id="password"
					type="password"
					bind:value={password}
					required
					class="w-full rounded-md border border-gray-600 bg-gray-700 px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>

			{#if error}
				<div class="text-sm text-red-400">{error}</div>
			{/if}

			<button
				type="submit"
				disabled={loading}
				class="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
			>
				{loading ? 'Loading...' : isSignUp ? 'Sign Up' : 'Sign In'}
			</button>

			<button
				type="button"
				on:click={() => (isSignUp = !isSignUp)}
				class="w-full text-sm text-blue-400 hover:text-blue-300"
			>
				{isSignUp ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
			</button>
		</form>
	</div>
</div>
