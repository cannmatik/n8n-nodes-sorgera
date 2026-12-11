# n8n-nodes-sorgera

Official n8n community node for [Sorgera Services](https://services.sorgera.com): multi-jurisdiction e-invoice validation, Hybrid PDF/A-3B generation, CII-to-UBL conversion, and Peppol SML/SMP directory lookup.

## Capabilities

- **Validator:** Peppol BIS Billing 3.0 (`v3.0.22`) & BIS 3.1.0, 7 PINT jurisdictions (`AE`, `A-NZ`, `SG`, `JP`, `MY`, `OM`, `EU`), Germany ZUGFeRD 2.5 / XRechnung 3.0 (`BR-DE`), France Factur-X 1.09 / FNFE CTC `V1.4.0.04` / Flux 10 E-Reporting / CDAR, and Poland KSeF FA(3).
- **Converter:** Peppol & UAE PINT AE XML to PDF (12 languages + Arabic RTL), Germany UBL to ZUGFeRD 2.5 Hybrid PDF/A-3B (DIN 5008 + GiroCode), France XML to Factur-X 1.09 Hybrid PDF/A-3B, Poland KSeF FA(3) XML to PDF, and CII/Hybrid PDF to Peppol UBL 2.1.
- **Directory & Account:** Search 9M+ Peppol SMP participants and query live Unified Credit rates.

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
3. `france-facturx-2026-validation.json` - Validate French Factur-X 1.09 & FNFE CTC `V1.4.0.04` payloads.

## Verified Community Node Checklist

- Package name starts with `n8n-nodes-` and includes `n8n-community-node-package` keyword.
- Strict TypeScript configuration (`tsconfig.json`), declarative `n8n.credentials` & `n8n.nodes` exports.
- Credential includes live HTTP connection test (`GET /api/credit-rates`).
- Zero external runtime dependencies outside `n8n-workflow` peer dependency.
