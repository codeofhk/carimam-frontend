<header class="public-header">
    <div class="header-inner">
        <h1>Digital Product Passport</h1>

        <svg
            class="passport-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            aria-hidden="true"
        >
            <path d="M7 3h8l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
            <path d="M15 3v5h5" />
            <path d="M9 12h6" />
            <path d="M9 16h6" />
        </svg>
    </div>
</header>

<style>
    .public-header {
        border-bottom: 1px solid #efefef;
        background: #fff;
    }

    .header-inner {
        width: min(1060px, calc(100% - 40px));
        margin: 0 auto;
        padding: 30px 0 20px;
        text-align: center;
    }

    h1 {
        margin: 0 0 10px;
        color: #16181b;
        font-size: 21px;
        line-height: 1.2;
        font-weight: 700;
    }

    .passport-icon {
        width: 24px;
        height: 24px;
        color: #25282b;
    }

    @media (max-width: 720px) {
        .header-inner {
            width: calc(100% - 24px);
            padding-top: 22px;
        }
    }

    @media (max-width: 640px) {
        .header-inner {
            width: calc(100% - 24px);
            padding: 16px 0 14px;
        }

        h1 {
            font-size: 18px;
        }
    }
</style>
