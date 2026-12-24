# dmarcpulse-check

<!-- live-badge-marketplace-mesh -->
[![DMARCPulse Live Trust Badge](https://getdmarcpulse.com/badge/getdmarcpulse.com.svg)](https://getdmarcpulse.com/badges) [![GitHub Marketplace](https://img.shields.io/badge/GitHub%20Marketplace-DMARCPulse%20DNS%2FDMARC%20Action-2088FF?logo=githubactions&logoColor=white)](https://github.com/marketplace/actions/dmarcpulse-dns-dmarc-check)

> **Embed your own live badge:** [Generate a free SVG trust badge at getdmarcpulse.com/badges](https://getdmarcpulse.com/badges) · **CI/CD Gate:** [Install from GitHub Marketplace](https://github.com/marketplace/actions/dmarcpulse-dns-dmarc-check)
<!-- /live-badge-marketplace-mesh -->


Zero-dependency Node 20+ CLI and GitHub Action for checking live **DMARC**, **SPF (recursive 10-lookup count)**, and **DKIM** DNS records after deploy. Powered by [DMARCPulse](https://getdmarcpulse.com).

## CLI Quickstart
```bash
npx -y dmarcpulse-cli yourdomain.com
npx -y dmarcpulse-cli yourdomain.com --strict
npx -y dmarcpulse-cli yourdomain.com --json
```

## GitHub Actions Post-Deploy Check
```yaml
name: Verify Email Auth DNS
on:
  push:
    branches: [main]
jobs:
  dmarc-check:
    runs-on: ubuntu-latest
    steps:
      - uses: karimdjermoun-svg/dmarcpulse-cli@v0.1.0
        with:
          domain: yourdomain.com
          strict: "true"
```

## Run in CI + Live Badge

Add this workflow to `.github/workflows/dmarcpulse.yml` in your repository:

```yaml
name: DMARCPulse DNS & DMARC Check
on: [push, pull_request]
jobs:
  dmarcpulse:
    runs-on: ubuntu-latest
    steps:
      - uses: karimdjermoun-svg/dmarcpulse-cli@v0.1.0
        with:
          domain: yourdomain.com
          strict: "true"
```

Show a live badge in your README (the image shows the latest stored result for that target, or 'Check Score' if none is stored yet):

```markdown
[![DMARCPulse email authentication check](https://getdmarcpulse.com/badge/cloudflare.com.svg?size=micro)](https://getdmarcpulse.com/report/cloudflare.com)
```

Create your own badge at [getdmarcpulse.com/badges](https://getdmarcpulse.com/badges). DMARCPulse reports live DNS records for technical diagnostics only; it is not legal counsel and does not guarantee deliverability.

## Live Research & Free Browser Tools

- **2026 Primary Research:** [DMARC & BIMI Adoption Benchmark](https://getdmarcpulse.com/benchmarks/dmarc-adoption) — Across 75 high-traffic domains, **78.7%** enforce `p=reject` and **56.0%** publish BIMI records.
- **Free Browser Utilities:**
  - [SPF 10-Lookup Counter](https://getdmarcpulse.com/tools/spf-lookup-counter) — Trace recursive DNS lookups before hitting the RFC 7208 PermError cliff.
  - [DMARC Rollout Builder](https://getdmarcpulse.com/tools/dmarc-rollout-builder) — Generate phased `p=none` -> `p=quarantine` -> `p=reject` DNS records safely.
- **Live Keyless Scanner:** [getdmarcpulse.com](https://getdmarcpulse.com) — Instant DMARC, SPF, DKIM, and deliverability grade for any domain.

## License
MIT
