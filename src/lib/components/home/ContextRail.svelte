<script>
    import { api } from '$lib/api.js';
    import { resolve, asset } from '$app/paths';

    let {
        workspace = null,
        projects = [],
        contacts = [],
        dataQuality = null
    } = $props();

    let changelogOpen = $state(false);
    let changelogLoading = $state(false);
    let changelogReleases = $state([]);

    async function openChangelog() {
        changelogOpen = true;
        if (changelogReleases.length > 0) return;
        changelogLoading = true;
        try {
            const res = await api.getChangelog();
            changelogReleases = res?.releases || [];
        } catch (err) {
            console.error('Failed to fetch changelog', err);
        } finally {
            changelogLoading = false;
        }
    }

    function initials(name) {
        return (name || '?')
            .split(' ')
            .map((p) => p[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    }
</script>

<aside class="context-rail">
    <!-- Workspace & Release -->
    <div class="rail-card">
        <h3>{workspace?.company_name || 'Carimam Studio'}</h3>
        <div class="release-meta">
            <p class="version">Version {workspace?.active_release_version || 'v48'}</p>
            <p>Updated {workspace?.updated_at || 'Dec 03, 2026'}</p>
        </div>

        <button type="button" class="rail-btn" onclick={openChangelog}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Changelog</span>
        </button>
    </div>

    <!-- Your Projects -->
    <div class="rail-card">
        <div class="rail-head-row">
            <h3>Your projects</h3>
            <a href={resolve("/product/model")} class="accent-link">+ Create</a>
        </div>

        {#if projects.length === 0}
            <p class="empty-txt">No projects found</p>
            <a href={resolve("/product/model")} class="rail-btn">+ Create project</a>
        {:else}
            <ul class="project-list">
                {#each projects as proj}
                    <li class="project-item">
                        <div class="project-top">
                            <span class="project-name">{proj.name}</span>
                            <span class="status-pill {proj.status}">{proj.status}</span>
                        </div>
                        <p class="project-target">
                            Target: <strong>-{proj.target_reduction_pct}% CO₂e</strong>
                        </p>
                    </li>
                {/each}
            </ul>
        {/if}
    </div>

    <!-- Point of Contact -->
    <div class="rail-card">
        <h3 class="mb-title">Point of contact</h3>

        {#if contacts.length === 0}
            <p class="empty-txt">No contacts assigned</p>
        {:else}
            <div class="contacts-list">
                {#each contacts as person}
                    <div class="contact-row">
                        <div class="contact-left">
                            {#if person.avatar_url}
                                <img src={person.avatar_url} alt={person.full_name} class="avatar-img" />
                            {:else}
                                <div class="avatar-fallback">{initials(person.full_name)}</div>
                            {/if}
                            <div class="contact-meta">
                                <p class="contact-name">{person.full_name}</p>
                                <p class="contact-role">{person.role_title}</p>
                            </div>
                        </div>

                        <a href={`mailto:${person.email}`} class="mail-btn" title={`Email ${person.full_name}`}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l9 6 9-6M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </a>
                    </div>
                {/each}
            </div>
        {/if}
    </div>

    <!-- Data Completeness -->
    <div class="rail-card">
        <div class="rail-head-row">
            <h3>Data completeness</h3>
            <a href={resolve("/factories")} class="accent-link">Improve →</a>
        </div>

        <div class="stacked-bar">
            <div class="seg-primary" style="width: {dataQuality?.verified_pct ?? 0}%"></div>
            <div class="seg-est" style="width: {dataQuality?.estimated_pct ?? 0}%"></div>
            <div class="seg-missing" style="width: {dataQuality?.missing_pct ?? 0}%"></div>
        </div>

        <div class="quality-grid">
            <div>
                <span class="dot primary"></span>
                <span class="q-label">Primary</span>
                <div class="q-val">{dataQuality?.verified_pct ?? 0}%</div>
            </div>
            <div>
                <span class="dot est"></span>
                <span class="q-label">Est.</span>
                <div class="q-val">{dataQuality?.estimated_pct ?? 0}%</div>
            </div>
            <div>
                <span class="dot missing"></span>
                <span class="q-label">Missing</span>
                <div class="q-val">{dataQuality?.missing_pct ?? 0}%</div>
            </div>
        </div>
    </div>
</aside>

{#if changelogOpen}
    <div
        class="modal-backdrop"
        role="presentation"
        onclick={(e) => e.target === e.currentTarget && (changelogOpen = false)}
    >
        <div class="slideover">
            <div class="slideover-head">
                <div>
                    <h3>Calculation Release Changelog</h3>
                    <p>Audit history & emission factor updates</p>
                </div>
                <button type="button" class="close-btn" onclick={() => (changelogOpen = false)}>×</button>
            </div>

            <div class="slideover-body">
                {#if changelogLoading}
                    <p class="empty-txt">Loading release history...</p>
                {:else if changelogReleases.length === 0}
                    <p class="empty-txt">No calculation releases recorded yet.</p>
                {:else}
                    {#each changelogReleases as rel}
                        <div class="release-card">
                            <div class="release-card-top">
                                <strong>Version {rel.version}</strong>
                                <span class="status-pill active">{rel.status}</span>
                            </div>
                            <p class="release-sub">{rel.name} · {rel.release_date || '—'}</p>
                            <ul class="highlights">
                                {#each rel.highlights as item}
                                    <li>{item}</li>
                                {/each}
                            </ul>
                        </div>
                    {/each}
                {/if}
            </div>
        </div>
    </div>
{/if}

<style>
    .context-rail {
        display: flex;
        flex-direction: column;
        gap: 16px;
        position: sticky;
        top: 24px;
    }

    .rail-card {
        background: #ffffff;
        border: 1px solid #e5e0d8;
        border-radius: 12px;
        padding: 16px;
        box-shadow: 0 1px 2px rgba(32, 32, 29, 0.03);
    }

    .rail-card h3 {
        margin: 0;
        font-size: 14px;
        font-weight: 600;
        color: #20201d;
    }

    .mb-title {
        margin-bottom: 12px !important;
    }

    .rail-head-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
    }

    .accent-link {
        font-size: 11px;
        font-weight: 600;
        color: #b65335;
        text-decoration: none;
    }

    .accent-link:hover {
        color: #8f3f2b;
    }

    .release-meta {
        margin-top: 8px;
        font-size: 12px;
        color: #6b655e;
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .release-meta p {
        margin: 0;
    }

    .release-meta .version {
        font-weight: 600;
        color: #20201d;
    }

    .rail-btn {
        margin-top: 12px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 500;
        color: #20201d;
        background: #faf8f2;
        border: 1px solid #e5e0d8;
        border-radius: 8px;
        padding: 6px 12px;
        text-decoration: none;
        cursor: pointer;
        transition: background 0.15s ease;
    }

    .rail-btn:hover {
        background: #efeae0;
    }

    .rail-btn svg {
        width: 14px;
        height: 14px;
        color: #6b655e;
    }

    .empty-txt {
        margin: 6px 0 0;
        font-size: 12px;
        color: #6b655e;
    }

    .project-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .project-item {
        padding: 10px;
        border-radius: 8px;
        background: #faf8f2;
        border: 1px solid #e5e0d8;
    }

    .project-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 8px;
    }

    .project-name {
        font-size: 12px;
        font-weight: 600;
        color: #20201d;
    }

    .project-target {
        margin: 4px 0 0;
        font-size: 11px;
        color: #6b655e;
    }

    .project-target strong {
        color: #3d7a5a;
    }

    .status-pill {
        font-size: 10px;
        font-weight: 700;
        text-transform: capitalize;
        padding: 2px 6px;
        border-radius: 4px;
        background: #faf8f2;
        color: #6b655e;
        border: 1px solid #e5e0d8;
    }

    .status-pill.active {
        background: #e6f2ec;
        color: #3d7a5a;
        border-color: transparent;
    }

    .contacts-list {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .contact-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
    }

    .contact-left {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
    }

    .avatar-img,
    .avatar-fallback {
        width: 32px;
        height: 32px;
        border-radius: 9999px;
        flex-shrink: 0;
    }

    .avatar-img {
        object-fit: cover;
        border: 1px solid #e5e0d8;
    }

    .avatar-fallback {
        background: #e7d8ce;
        color: #8f3f2b;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 700;
    }

    .contact-meta {
        min-width: 0;
    }

    .contact-name {
        margin: 0;
        font-size: 12px;
        font-weight: 600;
        color: #20201d;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .contact-role {
        margin: 1px 0 0;
        font-size: 11px;
        color: #6b655e;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .mail-btn {
        width: 28px;
        height: 28px;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #6b655e;
        flex-shrink: 0;
        transition: background 0.15s ease, color 0.15s ease;
    }

    .mail-btn:hover {
        background: #faf8f2;
        color: #b65335;
    }

    .mail-btn svg {
        width: 16px;
        height: 16px;
    }

    .stacked-bar {
        height: 10px;
        width: 100%;
        border-radius: 9999px;
        overflow: hidden;
        display: flex;
        background: #f1ece2;
        margin: 10px 0 12px;
    }

    .seg-primary { background: #3d7a5a; }
    .seg-est { background: #c99a49; }
    .seg-missing { background: #d9cec1; }

    .quality-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        font-size: 11px;
    }

    .dot {
        display: inline-block;
        width: 8px;
        height: 8px;
        border-radius: 9999px;
        margin-right: 4px;
    }

    .dot.primary { background: #3d7a5a; }
    .dot.est { background: #c99a49; }
    .dot.missing { background: #d9cec1; }

    .q-label {
        color: #6b655e;
    }

    .q-val {
        margin-top: 2px;
        font-weight: 650;
        color: #20201d;
        font-variant-numeric: tabular-nums;
    }

    /* Changelog Slide-over */
    .modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 60;
        background: rgba(32, 32, 29, 0.28);
        display: flex;
        justify-content: flex-end;
    }

    .slideover {
        width: min(440px, 100vw);
        height: 100%;
        background: #faf8f2;
        border-left: 1px solid #e5e0d8;
        box-shadow: -12px 0 32px rgba(32, 32, 29, 0.14);
        display: flex;
        flex-direction: column;
    }

    .slideover-head {
        padding: 16px 20px;
        background: #ffffff;
        border-bottom: 1px solid #e5e0d8;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .slideover-head h3 {
        margin: 0;
        font-size: 14px;
        font-weight: 600;
        color: #20201d;
    }

    .slideover-head p {
        margin: 2px 0 0;
        font-size: 12px;
        color: #6b655e;
    }

    .close-btn {
        width: 28px;
        height: 28px;
        border-radius: 6px;
        border: 1px solid #e5e0d8;
        background: #ffffff;
        color: #6b655e;
        font-size: 18px;
        cursor: pointer;
    }

    .slideover-body {
        padding: 20px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
    }

    .release-card {
        background: #ffffff;
        border: 1px solid #e5e0d8;
        border-radius: 10px;
        padding: 14px;
    }

    .release-card-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 13.5px;
        color: #20201d;
    }

    .release-sub {
        margin: 4px 0 0;
        font-size: 12px;
        color: #6b655e;
    }

    .highlights {
        margin: 10px 0 0;
        padding-left: 18px;
        font-size: 12px;
        color: #20201d;
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    @media (max-width: 1024px) {
        .context-rail {
            position: static;
        }
    }

    @media (max-width: 640px) {
        .rail-card {
            padding: 14px;
            box-sizing: border-box;
        }

        .accent-link {
            min-height: 44px;
            display: inline-flex;
            align-items: center;
            font-size: 13px;
        }

        .release-meta,
        .empty-txt,
        .project-name,
        .project-target,
        .status-pill,
        .contact-name,
        .contact-role,
        .quality-grid {
            font-size: 13px;
        }

        .rail-btn {
            width: 100%;
            min-height: 44px;
            justify-content: center;
            box-sizing: border-box;
            font-size: 13.5px;
        }

        .mail-btn {
            min-width: 44px;
            min-height: 44px;
        }

        .slideover {
            width: 100vw;
            max-width: 100%;
        }

        .slideover-head,
        .slideover-body {
            padding: 14px 16px;
        }

        .close-btn {
            min-width: 44px;
            min-height: 44px;
            flex-shrink: 0;
        }
    }

    @media (max-width: 400px) {
        .quality-grid {
            grid-template-columns: 1fr;
            gap: 8px;
        }
    }
</style>