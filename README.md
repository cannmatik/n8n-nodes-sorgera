# n8n-nodes-sorgera

Official n8n community node for [Sorgera Services](https://services.sorgera.com) (**REST API `v3.1.2`** & **On-Premise Engine `v1.1.2`**): multi-jurisdiction e-invoice validation, 13-language Hybrid PDF/A-3B generation, CII-to-UBL conversion, and Peppol SML/SMP directory lookup.

## Capabilities

- **Validator:** Peppol BIS Billing 3.0 (`v3.0.22`) & BIS 3.1 (`v3.1.0`), 7 PINT jurisdictions (`AE`, `A-NZ`, `SG`, `JP`, `MY`, `OM`, `EU`), Germany ZUGFeRD 2.5 / XRechnung 3.0 (`BR-DE`), France Factur-X 1.09.2 / FNFE CTC `V1.4.0.04` / Flux 10 E-Reporting / CDAR, and Poland KSeF FA(3).
- **Converter:** Peppol & 7 PINT XML to PDF across **13 languages** (including Arabic RTL `ar` and bilingual Arabic-English RTL `ar-en`), Germany UBL to ZUGFeRD 2.5 Hybrid PDF/A-3B (DIN 5008 + GiroCode), France XML to Factur-X 1.09.2 Hybrid PDF/A-3B, Poland KSeF FA(3) XML to PDF, and CII/Hybrid PDF to Peppol UBL 2.1.
- **Directory & Account:** Search 9M+ Peppol SMP participants and query live Unified Credit rates (`0 credits`).
- **Cloud or 100% Air-Gapped On-Premise:** Point the `Base URL` credential to `https://services.sorgera.com` (Cloud REST API `v3.1.2`) or your local Sorgera On-Premise Enterprise Engine `v1.1.2`.

## Ecosystem & Agent Parity

- **REST API:** `v3.1.2` (`https://services.sorgera.com/docs`)
- **Agent-Native CLI (`@sorgera/cli`):** `v1.1.2` (`npx @sorgera/cli --help`)
- **Remote Streamable HTTP MCP:** `v1.2.0` (`https://services.sorgera.com/api/mcp`) exposing **12 annotated tools** (including `render_invoice_pdf` for 100%-field-complete PDF/A-3B generation across 13 languages with Studio `templateId` support)
- **Plans & API Eligibility:** Production API/n8n/CLI/MCP access is unlocked on **Developer API (`€99/mo`, 1,200 Unified Credits)**, **ERP API (`€249/mo`, 6,000 Unified Credits)**, and **Enterprise & White-Label OEM** (includes 24h XML proof + 30-day Production Pilot credited 100% toward annual license). **Free (`€0`)** and **Office (`€19/mo` or `€29` 365-day pack)** cover browser validation and Web/ZIP downloads.

## Installation & Build

```bash
npm install n8n-nodes-sorgera
```

For local development inside `packages/n8n-nodes-sorgera`:

```bash
npm install
npm run build
```

## Workflow Templates

Ready-to-import n8n JSON templates live under [`templates/`](./templates):

1. `peppol-webhook-validate-to-pdf.json` - Webhook intake -> Peppol BIS 3.0 validation -> Conditional PDF generation.
2. `germany-zugferd-erp-pipeline.json` - Convert ERP UBL 2.1 into ZUGFeRD 2.5 Hybrid PDF/A-3B and verify `BR-DE` rules.
3. `france-facturx-2026-validation.json` - Validate French Factur-X 1.09.2 & FNFE CTC `V1.4.0.04` payloads.

## Verified Community Node Checklist

- Package name starts with `n8n-nodes-` and includes `n8n-community-node-package` keyword.
- Strict TypeScript configuration (`tsconfig.json`), declarative `n8n.credentials` & `n8n.nodes` exports.
- Credential includes live HTTP connection test (`GET /api/credit-rates`).
- Zero external runtime dependencies outside `n8n-workflow` peer dependency.

## Links

- **API & Agent Docs:** https://services.sorgera.com/docs/agents
- **Pricing & Unified Credits:** https://services.sorgera.com/pricing
- **On-Premise Enterprise (`v1.1.2`):** https://services.sorgera.com/on-premise
- **White-Label OEM:** https://services.sorgera.com/white-label
- **Integrator & SAP Ecosystem Partners:** https://services.sorgera.com/partners
