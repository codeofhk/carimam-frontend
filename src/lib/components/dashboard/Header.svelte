<script>
    import { onMount } from 'svelte';
    import { goto } from '$app/navigation';
    import { clearAuth, user } from '$lib/stores/auth.js';
    import { api } from '$lib/api.js';
    import { clickOutside } from '$lib/actions/clickOutside';

    let searchQuery = $state('');
    let showNotifications = $state(false);
    let showProfileMenu = $state(false);
    let notifications = $state([]);
    let unreadCount = $state(1); // Set to 1 to match your current badge screenshot

    onMount(async () => {
        try {
            const userData = await api.getProfile(localStorage.getItem('access_token'));
            user.set(userData);
        } catch (err) {
            console.error('Failed to load profile');
        }
    });

    function handleSearch(e) {
        if (e.key === 'Enter') {
            console.log('Querying:', searchQuery);
        }
    }

    function handleLogout() {
        clearAuth();
        goto('/login');
    }
</script>

<header class="dashboard-header">
    <div class="header-left">
        <div class="search-bar">
            <svg class="search-icon" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/>
            </svg>
            <input
                type="text"
                placeholder="Search product, batches, SKUs, or materials..."
                bind:value={searchQuery}
                onkeypress={handleSearch}
            />
        </div>
    </div>
    
    <div class="header-right">
        <div class="notification-wrapper" use:clickOutside onoutclick={() => showNotifications = false}>
            <button class="icon-btn" onclick={() => showNotifications = !showNotifications}>
                <svg viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"/>
                </svg>
                {#if unreadCount > 0}
                    <span class="badge">{unreadCount}</span>
                {/if}
            </button>
        </div>

        <div class="profile-wrapper" use:clickOutside onoutclick={() => showProfileMenu = false}>
            <button class="profile-btn" onclick={() => showProfileMenu = !showProfileMenu}>
                <div class="avatar">
                    {#if $user?.first_name}
                        {$user.first_name[0]}
                    {:else}
                        M
                    {/if}
                </div>
                <span class="profile-name">{$user?.first_name || 'MADHUSUDHANAN K'}</span>
                <svg viewBox="0 0 20 20" fill="currentColor" class="chevron">
                    <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/>
                </svg>
            </button>

            {#if showProfileMenu}
                <div class="dropdown profile-dropdown">
                    <button onclick={handleLogout}>Sign Out</button>
                </div>
            {/if}
        </div>
    </div>
</header>

<style>
    .dashboard-header {
        background: #ffffff;
        padding: 0 2rem;
        display: flex;
        justify-content: space-between;
        align-items: center; /* Aligns search bar and user section completely on one horizontal line */
        border-bottom: 1px solid #e2e8f0;
        z-index: 10;
        position: fixed;
        top: 0;
        right: 0;
        left: 16rem; /* Keeps layout separated from the 16rem wide sidebar */
        height: 4.5rem; /* Enhanced to accommodate larger inputs and clear visual pacing */
        box-sizing: border-box;
    }
    .header-left {
        flex: 1;
        max-width: 520px;
        display: flex;
        align-items: center;
    }
    .search-bar {
        position: relative;
        width: 100%;
    }
    .search-icon {
        position: absolute;
        left: 1rem;
        top: 50%;
        transform: translateY(-50%);
        width: 1.25rem;
        height: 1.25rem;
        color: #94a3b8;
    }
    .search-bar input {
        width: 100%;
        padding: 0.75rem 1rem 0.75rem 2.75rem; /* Generous padding for a modern look */
        border: 1px solid #e2e8f0;
        border-radius: 0.75rem; /* Smooth rounded corners for input elements */
        font-size: 0.95rem; /* Increased base font sizing */
        background: #f8fafc;
        color: #1e293b;
        transition: all 0.2s ease;
    }
    .search-bar input:focus {
        outline: none;
        border-color: #059669;
        background: #ffffff;
        box-shadow: 0 0 0 4px rgba(5, 149, 105, 0.08);
    }
    .header-right {
        display: flex;
        align-items: center;
        gap: 1.5rem;
        height: 100%;
    }
    .icon-btn {
        position: relative;
        background: none;
        border: none;
        cursor: pointer;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 0.75rem; /* Rounded notification buttons */
        display: flex;
        align-items: center;
        justify-content: center;
        color: #64748b;
        transition: background 0.2s;
    }
    .icon-btn:hover {
        background: #f1f5f9;
    }
    .icon-btn svg {
        width: 1.5rem;
        height: 1.5rem;
    }
    .badge {
        position: absolute;
        top: 2px;
        right: 2px;
        background: #ef4444;
        color: #ffffff;
        font-size: 0.7rem;
        font-weight: 700;
        padding: 0.125rem 0.35rem;
        border-radius: 9999px;
        min-width: 1.1rem;
        border: 2px solid #ffffff;
    }
    .profile-btn {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        background: none;
        border: none;
        cursor: pointer;
        padding: 0.5rem 0.75rem;
        border-radius: 0.75rem; /* Matching structural container radius */
        transition: background 0.2s;
    }
    .profile-btn:hover {
        background: #f1f5f9;
    }
    .avatar {
        width: 2.25rem;
        height: 2.25rem;
        border-radius: 50%;
        background: #059669;
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        font-size: 0.95rem;
    }
    .profile-name {
        font-size: 0.95rem; /* Scaled up profile reference font size */
        font-weight: 500;
        color: #334155;
    }
    .chevron {
        width: 1.1rem;
        height: 1.1rem;
        color: #94a3b8;
    }
    .profile-wrapper {
        position: relative;
    }
    .dropdown {
        position: absolute;
        right: 0;
        top: calc(100% + 0.5rem);
        background: #ffffff;
        border-radius: 0.75rem;
        box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
        border: 1px solid #e2e8f0;
        min-width: 160px;
        z-index: 50;
    }
    .dropdown button {
        width: 100%;
        padding: 0.75rem 1rem;
        text-align: left;
        background: none;
        border: none;
        cursor: pointer;
        font-size: 0.9rem;
        color: #334155;
    }
    .dropdown button:hover {
        background: #f1f5f9;
        border-radius: 0.75rem;
    }

    @media (max-width: 640px) {
        .dashboard-header {
            left: 0;
            padding: 0 0.75rem;
            height: 3.75rem;
            gap: 0.5rem;
            max-width: 100vw;
        }

        .header-left {
            min-width: 0;
            max-width: none;
        }

        .search-icon {
            left: 0.65rem;
            width: 1rem;
            height: 1rem;
        }

        .search-bar input {
            padding: 0.5rem 0.75rem 0.5rem 2.25rem;
            font-size: 0.875rem;
            min-height: 44px;
            box-sizing: border-box;
        }

        .header-right {
            gap: 0.25rem;
            flex-shrink: 0;
        }

        .icon-btn {
            min-width: 44px;
            min-height: 44px;
        }

        .profile-btn {
            min-height: 44px;
            padding: 0.25rem 0.375rem;
            gap: 0.375rem;
        }

        .profile-name {
            display: none;
        }

        .dropdown {
            max-width: calc(100vw - 1.5rem);
        }

        .dropdown button {
            min-height: 44px;
        }
    }
</style>