<script>
    import { onMount } from 'svelte';
    import { clearAuth, user } from '$lib/stores/auth.js';
    import { page } from '$app/stores';
    import { goto } from '$app/navigation';
    import { api } from '$lib/api';
    import { resolve, asset } from '$app/paths';
    let {onSearchTrigger} = $props();
    // Grouped, DPP-focused navigation data tree
    const menuGroups = [
        {
            groupName: 'Collect',
            items: [
                {
                    name: 'Sources',
                    path: '/sources',
                    icon: 'M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1z'
                },

                // Corporate is under Collect
                {
                    name: 'Corporate',
                    path: null,
                    expandable: true,
                    icon: 'M4 21h16 M6 21V7l5 3V6l5 3V4h3v17'
                },

                {
                    name: 'Materials',
                    path: '/materials',
                    icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10'
                },
                {
                    name: 'Products',
                    path: '/product',
                    icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
                },
                {
                    name: 'Factories',
                    path: '/factories',
                    icon: 'M3 21h18M5 21V10l5 3V8l5 3V5h4v16'
                },
                {
                    name: 'Rules',
                    path: '/rules',
                    icon: 'M4 7h16M4 12h16M4 17h16'
                }
            ]
        },
        {
            groupName: 'Measure',
            items: [
                {
                    name: 'Explorer',
                    path: '/explorer',
                    icon: 'M3 12l3-3 4 4 5-6 6 5'
                },
                {
                    name: 'Views',
                    path: '/views',
                    icon: 'M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1zM8 9h8M8 13h5'
                }
            ]
        },
        {
            groupName: 'Reduce',
            items: [
                {
                    name: 'Product',
                    path: '/product/model',
                    icon: 'M6 4h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2zM8 8h8M8 12h6M8 16h4'
                },
                {
                    name: 'Company',
                    path: '/company',
                    icon: 'M4 20h16M6 20V8h6v12M12 12h6v8M8 11h1M8 14h1M14 15h1M14 18h1'
                }
            ]
        },
        {
            groupName: 'Share',
            items: [
                {
                    name: 'QR Hub & Analytics',
                    path: '/qr-analytics',
                    icon: 'M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 001 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z'
                }
            ]
        }
    ];

    let corporateOpen = $state($page.url.pathname.startsWith('/corporate'));

    const corporateItems = [
        {
            name: 'Supplier Registry',
            path: '/corporate/suppliers',
            icon: 'M5 20V5a2 2 0 012-2h10a2 2 0 012 2v15 M3 20h18 M9 7h6 M9 11h6 M9 15h3'
        },
        {
            name: 'Certificate Vault',
            path: '/corporate/certificates',
            icon: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z M9 12l2 2 4-4'
        },
        {
            name: 'Batches & Serials',
            path: '/corporate/batches',
            icon: 'M6 4h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2z M8 8h8 M8 12h8 M8 16h4'
        }
    ];
   onMount(async () => {
        try {
            const userData = await api.getProfile(localStorage.getItem('access_token'));
            user.set(userData);
        } catch (err) {
            console.error('Failed to load profile');
        }
    });
    function handleLogout() {
        clearAuth();
        goto(resolve('/'));
    }
</script>
<aside class="sidebar">
    <!-- Brand Context Platform Identity Header -->
    <div class="logo-area">
        <img
            src={asset("/images/logos/carimam.svg")}
            class="logo-mark"
            alt="carimam"
        />
        <span class="brand-text">Carimam</span>
    </div>
    <!-- Categorized Menu Navigation Tree -->
    <nav class="nav-container">

        <!-- Home -->
        <button
            class="nav-item"
            class:active={$page.url.pathname === '/dashboard'}
            onclick={() => goto(resolve('/dashboard'))}
        >
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            >
                <path d="M3 11.5L12 4l9 7.5" />
                <path d="M5 10.5V20h14v-9.5" />
                <path d="M9 20v-5h6v5" />
            </svg>

            <span>Home</span>

            <span
                style="
                    margin-left: auto;
                    padding: 1px 5px;
                    border-radius: 4px;
                    background: #e7e5bc;
                    color: #77723b;
                    font-size: 10px;
                    font-weight: 700;
                "
            >
                β
            </span>
        </button>

        {#each menuGroups as group}
            <div class="menu-group">

                <h4 class="group-title">{group.groupName}</h4>

                <div class="group-items">

                    {#each group.items as item}

                        {#if item.expandable}

                            <!-- Corporate -->
                            <button
                                class="nav-item"
                                onclick={() => corporateOpen = !corporateOpen}
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                >
                                    <path d={item.icon} />
                                </svg>

                                <span>{item.name}</span>

                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    style="
                                        width: 16px;
                                        height: 16px;
                                        margin-left: auto;
                                        transition: transform 0.15s ease;
                                        transform: {corporateOpen
                                            ? 'rotate(180deg)'
                                            : 'rotate(0deg)'};
                                    "
                                >
                                    <path d="M6 9l6 6 6-6" />
                                </svg>
                            </button>

                            {#if corporateOpen}
                                <div
                                    class="group-items"
                                    style="padding-left: 1.25rem;"
                                >
                                    {#each corporateItems as subItem}
                                        <button
                                            class="nav-item"
                                            class:active={
                                                $page.url.pathname === subItem.path
                                            }
                                            onclick={() => goto(resolve(subItem.path))}
                                        >
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2"
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                            >
                                                <path d={subItem.icon} />
                                            </svg>

                                            <span>{subItem.name}</span>
                                        </button>
                                    {/each}
                                </div>
                            {/if}

                        {:else}

                            <!-- Normal item -->
                            <button
                                class="nav-item"
                                class:active={$page.url.pathname === item.path}
                                onclick={() => goto(resolve(item.path))}
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2"
                                >
                                    <path
                                        d={item.icon}
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                    />
                                </svg>

                                <span>{item.name}</span>
                            </button>

                        {/if}

                    {/each}

                </div>
            </div>
        {/each}

    </nav>
    <!-- Administrative Context Bottom Platform Footer -->
    <div class="sidebar-footer">
    <button class="utility-btn" onclick={onSearchTrigger} title="Global Search (⌘K)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <span>Search</span>
            </button>
        <div class="user-card">
            <div class="user-meta">
                <span class="user-name">{$user?.first_name}</span>
            </div>
            <button class="logout-btn" onclick={handleLogout} title="Sign Out">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
        </button>
        </div>
    </div>
</aside>
<style>
    .sidebar {
        width: 16rem;
        height: 100vh;
        position: fixed;
        top: 0;
        left: 0;
        z-index: 40;
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        background: #F3F0E8;
        color: #20201D;
        border-right: 1px solid #D4CEC2;
        /* Extremely subtle tactile paper effect */
        background-image:
            radial-gradient(
                rgba(32, 32, 29, 0.025) 0.6px,
                transparent 0.6px
            );
        background-size: 5px 5px;
    }
    /* ---------------------------------------------------------
       BRAND
       --------------------------------------------------------- */
    .logo-area {
        height: 4.5rem;
        padding: 1.5rem 1.25rem;
        display: flex;
        align-items: center;
        gap: 0.625rem;
        box-sizing: border-box;
        border-bottom: 1px solid #D4CEC2;
    }
    .logo-mark {
    width: 48px;
    height: 48px;
    color: #000;
    }
    .brand-mark {
        width: 1.75rem;
        height: 1.75rem;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 0.375rem;
        background: #20201D;
        color: #FAF8F2;
        font-size: 0.95rem;
        font-weight: 700;
        letter-spacing: -0.02em;
    }
    .brand-text {
        color: #20201D;
        font-size: 1.2rem;
        font-weight: 650;
        letter-spacing: -0.025em;
    }
    /* ---------------------------------------------------------
       NAVIGATION
       --------------------------------------------------------- */
    .nav-container {
        flex: 1;
        padding: 1.5rem 0.75rem;
        overflow-y: auto;
        scrollbar-width: thin;
        scrollbar-color: #D4CEC2 transparent;
    }
    .menu-group {
        margin-bottom: 1.75rem;
    }
    .group-title {
        margin: 0 0 0.55rem 0;
        padding-left: 0.75rem;
        color: #68645C;
        font-size: 0.62rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.1em;
    }
    .group-items {
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
    }
    .nav-item {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.65rem 0.875rem;
        border: 1px solid transparent;
        border-radius: 0.375rem;
        background: transparent;
        color: #68645C;
        cursor: pointer;
        font-family: inherit;
        font-size: 0.92rem;
        font-weight: 500;
        text-align: left;
        transition:
            background 0.15s ease,
            color 0.15s ease,
            border-color 0.15s ease;
    }
    .nav-item svg {
        width: 1.05rem;
        height: 1.05rem;
        flex-shrink: 0;
        color: #8A847A;
        transition: color 0.15s ease;
    }
    /* Hover */
    .nav-item:hover {
        background: #E8E1D4;
        color: #20201D;
    }
    .nav-item:hover svg {
        color: #20201D;
    }
    /* Active */
    .nav-item.active {
        background: #E7D8CE;
        border-color: #D6C4B8;
        color: #8F3F2B;
        font-weight: 650;
    }
    .nav-item.active svg {
        color: #B65335;
    }
    /* Small terracotta active marker */
    .nav-item.active::before {
        content: "";
        width: 3px;
        height: 1.1rem;
        margin-left: -0.875rem;
        margin-right: 0.05rem;
        border-radius: 0 2px 2px 0;
        background: #B65335;
    }
    /* ---------------------------------------------------------
       FOOTER
       --------------------------------------------------------- */
    .sidebar-footer {
        padding: 1rem 1.25rem;
        border-top: 1px solid #D4CEC2;
        background: #E8E1D4;
    }
    /* ---------------------------------------------------------
       SEARCH
       --------------------------------------------------------- */
    .utility-btn {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        gap: 0.65rem;
        margin-bottom: 0.75rem;
        padding: 0.6rem 0.75rem;
        border: 1px solid #D4CEC2;
        border-radius: 0.375rem;
        background: #FAF8F2;
        color: #68645C;
        cursor: pointer;
        font-family: inherit;
        font-size: 0.82rem;
        font-weight: 550;
        transition:
            background 0.15s ease,
            border-color 0.15s ease,
            color 0.15s ease;
    }
    .utility-btn svg {
        width: 1rem;
        height: 1rem;
        color: #68645C;
    }
    .utility-btn:hover {
        background: #F3F0E8;
        border-color: #B8B0A4;
        color: #20201D;
    }
    .utility-btn:hover svg {
        color: #B65335;
    }
    /* ---------------------------------------------------------
       USER CARD
       --------------------------------------------------------- */
    .user-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.7rem 0.75rem;
        background: #FAF8F2;
        border: 1px solid #D4CEC2;
        border-radius: 0.375rem;
    }
    .user-meta {
        min-width: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
    }
    .user-name {
        color: #20201D;
        font-size: 0.78rem;
        font-weight: 650;
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
    }
    /* ---------------------------------------------------------
       LOGOUT
       --------------------------------------------------------- */
    .logout-btn {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0.4rem;
        border: 0;
        border-radius: 0.25rem;
        background: transparent;
        color: #8A847A;
        cursor: pointer;
        transition:
            background 0.15s ease,
            color 0.15s ease;
    }
    .logout-btn svg {
        width: 1.05rem;
        height: 1.05rem;
    }
    .logout-btn:hover {
        background: #E7D8CE;
        color: #A94332;
    }
    /* ---------------------------------------------------------
       SCROLLBAR
       --------------------------------------------------------- */
    .nav-container::-webkit-scrollbar {
        width: 5px;
    }
    .nav-container::-webkit-scrollbar-track {
        background: transparent;
    }
    .nav-container::-webkit-scrollbar-thumb {
        background: #D4CEC2;
        border-radius: 10px;
    }
    .nav-container::-webkit-scrollbar-thumb:hover {
        background: #B8B0A4;
    }

    @media (max-width: 640px) {
        .sidebar {
            width: min(16rem, 82vw);
            max-width: 100vw;
        }

        .logo-area {
            height: 3.75rem;
            padding: 0.875rem 1rem;
        }

        .logo-mark {
            width: 36px;
            height: 36px;
        }

        .nav-container {
            padding: 1rem 0.625rem;
        }

        .group-title {
            font-size: 0.8125rem;
        }

        .nav-item {
            min-height: 44px;
            padding: 0.625rem 0.75rem;
            font-size: 0.875rem;
        }

        .sidebar-footer {
            padding: 0.75rem 1rem;
        }

        .utility-btn {
            min-height: 44px;
            font-size: 0.875rem;
        }

        .user-name {
            font-size: 0.8125rem;
        }

        .logout-btn {
            min-width: 44px;
            min-height: 44px;
        }
    }
</style>