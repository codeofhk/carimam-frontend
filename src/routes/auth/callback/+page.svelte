<script>
    import { onMount } from 'svelte';
    import { setAuth } from '$lib/stores/auth.js';
    import { goto } from '$app/navigation';
    import { resolve } from '$app/paths';

    onMount(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const accessToken = urlParams.get('access_token');
        const refreshToken = urlParams.get('refresh_token');

        if (accessToken) {
            setAuth(accessToken, refreshToken);
            goto(resolve('/dashboard'), { replaceState: true });
        } else {
            goto(resolve('/'), { replaceState: true });
        }
    });
</script>

<p>Completing sign in...</p>