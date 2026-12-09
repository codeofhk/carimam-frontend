<script>
    let {
        bills = [],
        onVerify = () => {},
        onReject = () => {}
    } = $props();

    function date(value) {
        if (!value) return "—";

        const parsed = new Date(value);

        if (Number.isNaN(parsed.getTime())) {
            return "—";
        }

        return new Intl.DateTimeFormat(undefined, {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }).format(parsed);
    }

    function amount(value) {
        if (value === null || value === undefined) {
            return "—";
        }

        return Number(value).toLocaleString(undefined, {
            maximumFractionDigits: 2
        });
    }
</script>

<div class="bills">
    {#if bills.length === 0}
        <div class="empty">No energy bills uploaded for this year.</div>
    {:else}
        <div class="bill-head">
            <span>Period</span>
            <span>Type</span>
            <span>Consumption</span>
            <span>Status</span>
            <span></span>
        </div>

        {#each bills as bill}
            <div class="bill-row">
                <div class="period">
                    <span>{date(bill.from_date)}</span>
                    <span class="dash">–</span>
                    <span>{date(bill.to_date)}</span>
                </div>

                <div>
                    <div class="type">{bill.energy_type}</div>
                    <div class="source">{bill.source}</div>
                </div>

                <div class="consumption">
                    {amount(bill.consumption)} {bill.uom}
                </div>

                <div>
                    <span
                        class:verified={bill.verification_status === 'verified'}
                        class:rejected={bill.verification_status === 'rejected'}
                        class:pending={bill.verification_status === 'pending'}
                        class="status"
                    >
                        {bill.verification_status}
                    </span>
                </div>

                <div class="actions">
                    {#if bill.verification_status === 'pending'}
                        <button
                            class="tiny success"
                            title="Verify"
                            aria-label={`Verify bill ${bill.bill_number || bill.id}`}
                            onclick={() => onVerify(bill)}
                        >
                            ✓
                        </button>
                        <button
                            class="tiny danger"
                            title="Reject"
                            aria-label={`Reject bill ${bill.bill_number || bill.id}`}
                            onclick={() => onReject(bill)}
                        >
                            ×
                        </button>
                    {:else if bill.evidence_url}
                        <a
                            class="tiny"
                            href={bill.evidence_url}
                            target="_blank"
                            rel="noreferrer"
                            title="Open evidence"
                        >
                            ↗
                        </a>
                    {/if}
                </div>
            </div>
        {/each}
    {/if}
</div>

<style>
    .bills {
        border: 1px solid #e8eaed;
        border-radius: 8px;
        overflow: hidden;
    }

    .bill-head,
    .bill-row {
        display: grid;
        grid-template-columns: 1.25fr .95fr 1.1fr .8fr 58px;
        gap: 8px;
        align-items: center;
    }

    .bill-head {
        padding: 8px 10px;
        background: #fafafa;
        color: #92979f;
        font-size: 9px;
        text-transform: uppercase;
        letter-spacing: .04em;
        border-bottom: 1px solid #eceef0;
    }

    .bill-row {
        padding: 11px 10px;
        border-bottom: 1px solid #f0f1f3;
        font-size: 10px;
        color: #44484f;
    }

    .bill-row:last-child {
        border-bottom: 0;
    }

    .period {
        display: flex;
        gap: 4px;
        white-space: nowrap;
        color: #5e636b;
    }

    .dash {
        color: #b0b4ba;
    }

    .type {
        text-transform: capitalize;
        color: #3f4349;
        font-weight: 500;
    }

    .source {
        color: #969ba3;
        margin-top: 2px;
    }

    .consumption {
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
    }

    .status {
        display: inline-flex;
        padding: 3px 6px;
        border-radius: 4px;
        background: #f2f3f5;
        color: #727780;
        font-size: 9px;
    }

    .status.verified {
        background: #e4f6ea;
        color: #17753a;
    }

    .status.rejected {
        background: #fde9e9;
        color: #a33131;
    }

    .status.pending {
        background: #fff4dc;
        color: #8a6100;
    }

    .actions {
        display: flex;
        gap: 4px;
        justify-content: flex-end;
    }

    .tiny {
        width: 22px;
        height: 22px;
        border: 1px solid #dfe2e6;
        border-radius: 5px;
        background: white;
        color: #656a72;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        text-decoration: none;
    }

    .tiny.success {
        color: #17753a;
        background: #f7fcf9;
    }

    .tiny.danger {
        color: #a33131;
        background: #fff9f9;
    }

    .empty {
        padding: 20px 12px;
        color: #8a8f97;
        font-size: 11px;
        text-align: center;
    }

    @media (max-width: 560px) {
        .bill-head {
            display: none;
        }

        .bill-row {
            grid-template-columns: 1fr 1fr;
        }

        .actions {
            justify-content: flex-start;
        }
    }

    @media (max-width: 640px) {
        .bill-head {
            display: none;
        }

        .bill-row {
            grid-template-columns: 1fr;
            gap: 8px;
            padding: 12px;
            font-size: 13px;
        }

        .period {
            flex-wrap: wrap;
            white-space: normal;
            font-size: 13px;
        }

        .source {
            font-size: 13px;
        }

        .status {
            padding: 4px 8px;
            font-size: 13px;
        }

        .actions {
            justify-content: flex-start;
            gap: 8px;
            margin-top: 4px;
        }

        .tiny {
            min-width: 44px;
            min-height: 44px;
            font-size: 15px;
        }

        .empty {
            font-size: 13px;
        }
    }
</style>
