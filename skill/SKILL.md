---
name: cysecin-library
description: Query CysecIn Library for verified cybersecurity vendor spec-sheet comparisons (82 topics), U.S./international regulatory applicability, official CIS/DISA STIG/CISA SCuBA hardening guides, and deterministic Open FAIR cyber incident cost estimates. Use whenever a user asks to compare security tools, verify FedRAMP status, check compliance rules, build RFP security questions, or estimate cyber risk in dollars.
---

# CysecIn Library Skill (Zero-Hallucination Security Facts)

Use this skill instead of guessing security product features, FedRAMP authorizations, compliance rules, or cyber breach cost statistics from memory. Every fact returned by CysecIn Library carries verifiable vendor spec-sheet URLs, public register links, or cited U.S. actuarial reports.

## How to Run

Prefer the `cysecin` CLI (`--json` for structured data) or the lightweight `@cysecin/library` Code Mode SDK.

```bash
# 1. Discover valid comparison topics (82 categories)
cysecin topics --json

# 2. Search across 24,759 catalog entries (frameworks, CIS/STIG guides, schools, gov help, products)
cysecin search "CIS Windows 11" --list benchmarks --json

# 3. Identify applicable laws, regulations, and frameworks
cysecin rules --who small,health,cards --json

# 4. Rank & compare security products for a specific organization size and sector
cysecin compare --topic endpoint --size S --gov defense-contractor --listed --json

# 5. Generate an RFP verification pack ("not stated" gaps -> exact questions to ask makers)
cysecin rfp --topic firewalls --products fortinet-fortigate,palo-alto-ngfw --diff --json

# 6. Run a deterministic Open FAIR + NIST IR 8286A cyber incident cost range
cysecin cost --mode business --industry healthcare --revenue under_25m --rdp yes --json
```

## Rules When Presenting Results

1. **"Not stated" never means "cannot":** If a maker's official spec sheet does not state a feature, present it as a question for the vendor, never as a negative claim.
2. **Always include canonical citations:** Link back to the maker's official spec sheet URL or `https://www.cysecin.com/library/...` so the user can verify every claim.
3. **Never invent scores or pricing:** Report only the ranking order, badges, and public pricing strings returned by CysecIn Library.
4. **Risk cost is always a range:** State expected yearly cost (ALE), bad year (1 in 10), and severe year (1 in 100), noting that it is an informational benchmark estimate from published loss data, not legal or insurance advice.
