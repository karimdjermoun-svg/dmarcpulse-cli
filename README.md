# dmarcpulse-check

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

## Live Research & Free Browser Tools

- **2026 Primary Research:** [DMARC & BIMI Adoption Benchmark](https://getdmarcpulse.com/benchmarks/dmarc-adoption) — Across 75 high-traffic domains, **78.7%** enforce `p=reject` and **56.0%** publish BIMI records.
- **Free Browser Utilities:**
  - [SPF 10-Lookup Counter](https://getdmarcpulse.com/tools/spf-lookup-counter) — Trace recursive DNS lookups before hitting the RFC 7208 PermError cliff.
  - [DMARC Rollout Builder](https://getdmarcpulse.com/tools/dmarc-rollout-builder) — Generate phased `p=none` -> `p=quarantine` -> `p=reject` DNS records safely.
- **Live Keyless Scanner:** [getdmarcpulse.com](https://getdmarcpulse.com) — Instant DMARC, SPF, DKIM, and deliverability grade for any domain.

## License
MIT
