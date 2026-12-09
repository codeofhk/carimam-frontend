<script>
	import { goto } from '$app/navigation';

	let {
		title = 'Module Under Construction',
		subtitle = 'We are actively building and calibrating this workspace. Check back soon or return to an active view.',
		badge = 'In Development',
		eta = '',
		backHref = '/product',
		backLabel = 'Back to Products',
		highlights = []
	} = $props();
</script>

<div class="maintenance-page">
	<div class="maintenance-card">
		<!-- Status Pill -->
		<div class="status-pill">
			<span class="pulse-dot" aria-hidden="true"></span>
			<span>{badge}</span>
		</div>

		<!-- Icon -->
		<div class="icon-box" aria-hidden="true">
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z"
				/>
			</svg>
		</div>

		<!-- Heading & Copy -->
		<h1 class="title">{title}</h1>
		<p class="subtitle">{subtitle}</p>

		{#if eta}
			<div class="eta-tag">
				<span>Estimated availability:</span>
				<strong class="mono">{eta}</strong>
			</div>
		{/if}

		<!-- Optional Planned Features List -->
		{#if highlights.length > 0}
			<div class="roadmap-box">
				<div class="roadmap-lbl">What's coming to this page</div>
				<ul class="roadmap-list">
					{#each highlights as item}
						<li>
							<span class="check-dot" aria-hidden="true"></span>
							<span>{item}</span>
						</li>
					{/each}
				</ul>
			</div>
		{/if}

		<!-- Actions -->
		<div class="actions">
			<button class="btn btn-primary" onclick={() => goto(backHref)}>
				{backLabel}
			</button>
			<button class="btn btn-secondary" onclick={() => history.back()}>
				Go Back
			</button>
		</div>
	</div>
</div>

<style>
	.maintenance-page {
		width: 100%;
		min-height: calc(100vh - 120px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 24px 16px;
		color: #1F1D1A;
		font-family: 'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
	}

	.maintenance-card {
		width: 100%;
		max-width: 520px;
		background: #FFFFFF;
		border: 1px solid #E6E2DA;
		border-radius: 14px;
		padding: 36px 32px;
		text-align: center;
		box-shadow: 0 2px 10px rgba(31, 29, 26, 0.03);
	}

	.status-pill {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 4px 12px;
		border-radius: 999px;
		background: #FDF3EF;
		border: 1px solid #F0D9D0;
		color: #A64B2A;
		font-size: 11.5px;
		font-weight: 600;
		letter-spacing: 0.02em;
		margin-bottom: 20px;
	}

	.pulse-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #A64B2A;
		animation: pulse 1.8s infinite ease-in-out;
	}

	@keyframes pulse {
		0%,
		100% {
			opacity: 1;
			transform: scale(1);
		}
		50% {
			opacity: 0.4;
			transform: scale(0.85);
		}
	}

	.icon-box {
		width: 56px;
		height: 56px;
		margin: 0 auto 18px;
		border-radius: 12px;
		background: #F5F3EE;
		border: 1px solid #E6E2DA;
		color: #A64B2A;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.icon-box svg {
		width: 26px;
		height: 26px;
	}

	.title {
		margin: 0 0 10px;
		font-size: 22px;
		font-weight: 700;
		letter-spacing: -0.025em;
		color: #1F1D1A;
	}

	.subtitle {
		margin: 0 auto 20px;
		max-width: 410px;
		font-size: 13.5px;
		line-height: 1.6;
		color: #6E6A63;
	}

	.eta-tag {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 5px 12px;
		border-radius: 6px;
		background: #F5F3EE;
		border: 1px solid #E6E2DA;
		font-size: 12px;
		color: #6E6A63;
		margin-bottom: 22px;
	}

	.eta-tag strong {
		color: #1F1D1A;
	}

	.roadmap-box {
		text-align: left;
		background: #FAF9F6;
		border: 1px solid #E6E2DA;
		border-radius: 10px;
		padding: 14px 16px;
		margin-bottom: 24px;
	}

	.roadmap-lbl {
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: #6E6A63;
		margin-bottom: 10px;
	}

	.roadmap-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.roadmap-list li {
		display: flex;
		align-items: center;
		gap: 9px;
		font-size: 13px;
		color: #1F1D1A;
	}

	.check-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: #3B6E5C;
		flex-shrink: 0;
	}

	.actions {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		flex-wrap: wrap;
	}

	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 9px 16px;
		border-radius: 6px;
		font-family: inherit;
		font-size: 13px;
		font-weight: 600;
		cursor: pointer;
		transition: background 0.15s ease, border-color 0.15s ease;
	}

	.btn-primary {
		background: #A64B2A;
		color: #FFFFFF;
		border: 1px solid #A64B2A;
	}

	.btn-primary:hover {
		background: #8C3D20;
		border-color: #8C3D20;
	}

	.btn-secondary {
		background: #F5F3EE;
		color: #1F1D1A;
		border: 1px solid #D8D3C8;
	}

	.btn-secondary:hover {
		background: #E8E3D9;
	}

	.mono {
		font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
		font-variant-numeric: tabular-nums;
	}


	@media (max-width: 640px) {
		.maintenance-page {
			padding: 16px 12px;
			box-sizing: border-box;
		}

		.maintenance-card {
			padding: 24px 18px;
			box-sizing: border-box;
		}

		.status-pill {
			font-size: 13px;
			margin-bottom: 16px;
		}

		.title {
			font-size: 20px;
			line-height: 1.25;
		}

		.subtitle {
			font-size: 13.5px;
			line-height: 1.55;
		}

		.eta-tag {
			font-size: 13px;
			flex-wrap: wrap;
			justify-content: center;
		}

		.roadmap-box {
			padding: 12px 14px;
			margin-bottom: 20px;
		}

		.roadmap-lbl {
			font-size: 13px;
		}

		.roadmap-list li {
			align-items: flex-start;
			font-size: 13.5px;
		}

		.check-dot {
			margin-top: 6px;
		}

		.actions {
			flex-direction: column;
			width: 100%;
		}

		.btn {
			width: 100%;
			min-height: 44px;
			box-sizing: border-box;
			font-size: 14px;
		}
	}

	@media (max-width: 400px) {
		.maintenance-card {
			padding: 20px 14px;
		}

		.title {
			font-size: 18.5px;
		}
	}
</style>