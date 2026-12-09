<script>
    import { resolve } from "$app/paths";
    let { updatedAt } = $props();
</script>

<footer class="footer">
    <!-- <div class="updated">Updated on {updatedAt}</div> -->

    <div class="powered">
        <span>Powered by</span>
        <strong>Cariman</strong>
    </div>

    <p>
        Our methodology is independently reviewed by PwC for ISO 14040:2006
        and ISO 14044:2006 compliance.
    </p>

    <a href={resolve("/methodology")}>Learn more</a>

    <div class="certifications" aria-label="Certification marks">
        <span>ISO<br /><small>14040-44</small></span>
        <span>PEF</span>
        <span>Apparel<br />Footwear</span>
    </div>
</footer>

<style>
    .footer {
        padding: 48px 0 58px;
        border-top: 1px solid #ededed;
        color: #85878a;
        text-align: center;
    }

    .updated,
    .powered,
    .footer p,
    .footer a {
        font-size: 14px;
    }

    .updated {
        margin-bottom: 24px;
    }

    .powered {
        display: flex;
        justify-content: center;
        gap: 7px;
        align-items: center;
        margin-bottom: 22px;
    }

    .powered strong {
        color: #4a4d50;
    }

    .footer p {
        margin: 0 auto 6px;
        max-width: 820px;
        line-height: 1.55;
    }

    .footer a {
        color: inherit;
        text-decoration: underline;
    }

    .certifications {
        display: flex;
        justify-content: center;
        gap: 24px;
        margin-top: 28px;
        font-size: 11px;
        font-weight: 700;
    }

    @media (max-width: 640px) {
        .footer {
            padding: 32px 16px 40px;
        }

        .powered {
            margin-bottom: 14px;
        }

        .footer a {
            display: inline-flex;
            align-items: center;
            min-height: 44px;
            padding: 0 8px;
        }

        .certifications {
            flex-wrap: wrap;
            gap: 16px;
            margin-top: 20px;
            font-size: 13px;
        }
    }
</style>
