#!/usr/bin/env node
/**
 * dmarcpulse-cli — Zero-dependency Node 18+ CLI for live DMARC/SPF/DKIM/BIMI DNS checks.
 * Usage: npx -y dmarcpulse-cli <domain> [--strict] [--json]
 */

const VERSION = "0.1.0";
const API_BASE = process.env.DMARCPULSE_API_BASE || "https://getdmarcpulse.com";
const DOMAIN_RE = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

function printHelp() {
  console.log([
    "dmarcpulse-cli v" + VERSION + " — Live DMARC, SPF (10-lookup) & DKIM DNS checker",
    "",
    "Usage:",
    "  npx -y dmarcpulse-cli <domain> [options]",
    "",
    "Options:",
    "  --strict       Exit with code 1 if DMARC is missing, SPF > 10 lookups, or grade is D/F",
    "  --json         Output raw JSON response",
    "  -v, --version  Show version",
    "  -h, --help     Show this help message",
    "",
    "Examples:",
    "  npx -y dmarcpulse-cli cloudflare.com",
    "  npx -y dmarcpulse-cli example.com --strict",
    "  npx -y dmarcpulse-cli example.com --json",
    "",
    "Powered by DMARCPulse (https://getdmarcpulse.com)",
  ].join("\n"));
}

function normalizeDomain(raw) {
  let d = String(raw || "").trim().toLowerCase();
  d = d.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/:\d+$/, "").replace(/\.$/, "");
  if (d.includes("@")) d = d.split("@").pop() || "";
  return d;
}

function scoreToGrade(score) {
  if (typeof score !== "number" || Number.isNaN(score)) return "UNKNOWN";
  if (score >= 90) return "A";
  if (score >= 80) return "B";
  if (score >= 70) return "C";
  if (score >= 60) return "D";
  return "F";
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
    printHelp();
    process.exit(0);
  }
  if (args.includes("-v") || args.includes("--version")) {
    console.log(VERSION);
    process.exit(0);
  }

  const strict = args.includes("--strict");
  const jsonOut = args.includes("--json");
  const positional = args.filter((a) => !a.startsWith("-"));
  const domain = normalizeDomain(positional[0]);

  if (!domain || !DOMAIN_RE.test(domain)) {
    console.error("Error: Invalid domain \"" + (positional[0] || "") + "\". Pass a valid hostname like example.com.");
    process.exit(2);
  }

  const url = API_BASE + "/api/audit?domain=" + encodeURIComponent(domain) + "&ref=cli";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  let data;
  try {
    const res = await fetch(url, {
      headers: {
        "Accept": "application/json",
        "User-Agent": "dmarcpulse-cli/" + VERSION,
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      console.error("Error: DMARCPulse API returned HTTP " + res.status + " for " + domain);
      process.exit(2);
    }
    data = await res.json();
  } catch (err) {
    console.error("Error: Failed to reach " + url + ": " + (err?.message || err));
    process.exit(2);
  } finally {
    clearTimeout(timer);
  }

  const scoreTotal = typeof data.score === "number" ? data.score : data.score?.total;
  const reportUrl = data.report_url || (API_BASE + "/?domain=" + encodeURIComponent(domain));
  const grade = String(data.grade || scoreToGrade(scoreTotal)).toUpperCase();
  const spfLookups = data.spf?.lookupCount ?? data.spf_lookups ?? data.spf?.lookups ?? "n/a";
  const dmarcPolicy = data.dmarc?.policy ?? data.dmarc_policy ?? "missing";
  const fixes = Array.isArray(data.exact_dns_fixes)
    ? data.exact_dns_fixes
    : Array.isArray(data.fixes)
      ? data.fixes
      : [];

  if (jsonOut) {
    console.log(JSON.stringify({ ...data, grade, report_url: reportUrl }, null, 2));
  } else {
    console.log("DMARCPulse Check — " + domain);
    console.log("Score/Grade: " + (scoreTotal ?? "n/a") + "/100 (" + grade + ")");
    console.log("DMARC:       " + dmarcPolicy);
    console.log("SPF Lookups: " + spfLookups + "/10");
    if (fixes.length > 0) {
      console.log("Fixes:");
      for (const f of fixes) {
        if (typeof f === "string") console.log("  - " + f);
        else console.log("  - " + (f.title || "Fix") + ": " + (f.host || "") + " " + (f.type || "TXT") + " " + (f.value || ""));
      }
    }
    console.log("Report URL:  " + reportUrl);
  }

  if (strict) {
    const failedGrade = ["D", "F", "UNKNOWN"].includes(grade);
    const missingDmarc = !dmarcPolicy || dmarcPolicy === "missing" || dmarcPolicy === "none_found";
    const spfOverflow = typeof spfLookups === "number" && spfLookups > 10;
    if (failedGrade || missingDmarc || spfOverflow) {
      process.exit(1);
    }
  }
}

void main();
