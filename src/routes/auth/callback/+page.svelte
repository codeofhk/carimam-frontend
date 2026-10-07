<script>
    // This runs on the client side
    import { onMount } from 'svelte';
    import { setAuth } from '$lib/stores/auth.js';
    import { goto } from '$app/navigation';
	import { api } from '$lib/api';

    onMount(async () => {
        const urlParams = new URLSearchParams(window.location.search);
        const accessToken = urlParams.get('access_token');
        const refreshToken = urlParams.get('refresh_token');
        // const email = urlParams.get('email');
        // const name = urlParams.get('name');

        if (accessToken) {
            // Update your setAuth store method to accept and save user data to localStorage
            setAuth(accessToken, refreshToken);
            goto('/dashboard');
        } else {
            // Handle error – maybe show a message
            goto('/login?error=sso_failed');
        }
    });
</script>

<p>Completing sign in...</p>