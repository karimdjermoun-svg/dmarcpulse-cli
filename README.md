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

## License
MIT
