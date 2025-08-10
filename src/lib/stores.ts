// src/lib/stores.ts
import { writable } from 'svelte/store';
import type { User } from '@supabase/supabase-js';
import type { Network, UserNetwork } from './supabaseClient';

export const user = writable<User | null>(null);
export const currentNetwork = writable<Network | null>(null);
export const currentUserNetwork = writable<UserNetwork | null>(null);
