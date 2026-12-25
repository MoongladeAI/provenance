# AGENTS.md — `moonglade-provenance`

Operational instructions for AI coding and verification agents working in this repository.

## Key Docs
- Overview & CLI/API: `README.md` and `packages/provenance-ts/README.md`
- Onboarding & Key Management: `docs/ONBOARDING.md`
- Security Policy: `SECURITY.md`
- Contribution Rules: `CONTRIBUTING.md`
- Privacy Policy: `PRIVACY.md`

## Build & Verify
```bash
npm run build
npm test
```

## Non-Negotiable Invariants
- **Never handle raw secrets:** Do not read, print, log, or transmit private keys, seed phrases, or `.env` files. All signing goes through `mg-keybroker` / local OS keychain.
- **Fail closed:** Never downgrade or bypass signature verification, domain separation (`MOONGLADE-PQC-HYBRID-V1\0` in hybrid mode), or missing post-quantum components.
- **Deterministic reporting:** Always surface exact verification outcomes, key fingerprints, algorithms, and failing checks verbatim.

## Reporting & Issues
- **Security vulnerabilities:** **Never** open a public GitHub issue. Follow `SECURITY.md` (email `moongladeai@gmail.com`, subject `[SECURITY] moonglade-provenance: <summary>`).
- **Bugs & enhancements:** Open a public GitHub issue at `https://github.com/MoongladeAI/provenance/issues` with reproducible steps, version, and expected vs. actual output—with **no** secrets, PII, or private keys attached.
