<script>
    // This runs on the client side
    import { onMount } from 'svelte';
    import { setAuth } from '$lib/stores/auth.js';
    import { goto } from '$app/navigation';
    import { resolve } from '$app/paths';

    onMount(async () => {
        const urlParams = new URLSearchParams(window.location.search);
        const accessToken = urlParams.get('access_token');
        const refreshToken = urlParams.get('refresh_token');
        // const email = urlParams.get('email');
        // const name = urlParams.get('name');

        if (accessToken) {
            // Update your setAuth store method to accept and save user data to localStorage
            setAuth(accessToken, refreshToken);
            goto(resolve('/dashboard'));
        } else {
            // Handle error – maybe show a message
            goto(resolve('/'));
        }
    });
</script>

<p>Completing sign in...</p>