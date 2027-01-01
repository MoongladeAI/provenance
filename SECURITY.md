# Security policy

Historical 2.6.0/2.6.1 audits are recorded in `CHANGELOG.md` and `docs/ubuntu/2026-10-24-provenance-2-6-1/QA.md`; the 2.7.0 staging candidate audit and verification requirements are recorded in `docs/ubuntu/2026-11-14-provenance-2-7-0/QA.md`. Changes in 2.7.1 and 2.7.2 are described in `CHANGELOG.md`. No version is declared supported beyond what its audit covers. The latest 2.7 release (`2.7.2`) is intended to receive security fixes. Older major and minor versions have no support commitment here.

## Reporting a vulnerability

Use GitHub private vulnerability reporting through the repository's Security tab. Keep exploit details out of public issues. Private reporting must be enabled and checked before publication. If that route is unavailable, hold sensitive details until a private channel has been established. This repository does not publish a personal reporting email address.

Maintainers aim to acknowledge reports within seven days. That is a target, not a guarantee. Agree on a disclosure date after a fix is available or as part of a coordinated response.

## Trust boundary

The CLI and MCP server run with the operator's filesystem permissions. A supplied MCP path authorizes a local read. The server is not an operating-system sandbox and does not infer human approval or signer authority. Its public tools do not sign.

Protect private keys and workspace write permissions. The implementation does not cover concurrent hostile filesystem writers or certificate revocation checks. In addition:

- **Auxiliary WASM helpers are not full trust validators**: `parse_openpgp_armored_signature_hex` performs structural OpenPGP V4 packet extraction without Ed25519 signature verification, and `verify_rfc3161_timestamp` performs DER `messageImprint` structural inspection without CMS/X.509 signature or trust-anchor validation. Use `ProvenanceEngine.verifyDocument` (with `timestampTrustAnchors`) and top-level `verifyTimeStampToken` (with explicit `trustAnchors`) for cryptographic verification.
- **Display badges are not authorization gates**: `getArtifactBadge` without `publicKeyPem` returns `HASH_ONLY` (`[HASH-ONLY · UNVERIFIED]`) on a matching digest, and `formatHtmlBadge` renders informational status markup only; neither verifies signatures nor grants authorization.

Report integrity failures, scope or signer policy bypasses, malformed-input acceptance, symlink escapes and misleading assurance labels privately.
