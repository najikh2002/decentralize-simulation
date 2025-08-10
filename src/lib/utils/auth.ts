// src/lib/utils/auth.ts
import { supabase } from '../supabaseClient';
import { user } from '../stores';
import { goto } from '$app/navigation';

export async function signIn(email: string, password: string) {
	const { data, error } = await supabase.auth.signInWithPassword({
		email,
		password
	});

	if (error) throw error;
	return data;
}

export async function signUp(email: string, password: string, username: string) {
	const { data, error } = await supabase.auth.signUp({
		email,
		password
	});

	if (error) throw error;

	// Create profile
	if (data.user) {
		await supabase
			.from('user_profiles')
			.insert([{ id: data.user.id, username, full_name: username }]);
	}

	return data;
}

export async function signOut() {
	await supabase.auth.signOut();
	user.set(null);
	goto('/login');
}

// Initialize auth state
supabase.auth.onAuthStateChange((event, session) => {
	user.set(session?.user ?? null);
});
