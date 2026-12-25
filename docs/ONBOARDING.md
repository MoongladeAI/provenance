# Onboarding & Key Management Guide (Human Users & AI Agents)

This guide covers safe, local-first onboarding and key lifecycle management for **`moonglade-provenance`** (`@moonglade/provenance`), including optional post-quantum hybrid signing (`Ed25519` + FIPS 204 `ML-DSA-65`) via `mg-pqc` and `mg-keybroker`.

> **Core Invariant:** Neither human users nor AI agents should handle raw private key material directly. Key generation, storage, and signing stay isolated inside the local keyring / `mg-keybroker` boundary.

---

## 1. Human User Onboarding (3 Steps)

### Step 1: Initialize Your Keypair
Generate a per-device **Ed25519** signing key (default). Use `--hybrid` when targeting post-quantum hybrid mode (`Ed25519` + `ML-DSA-65`):

```bash
provenance key init --label "work-laptop-2026"
# Optional post-quantum hybrid mode (Provenance 3.0.0+):
provenance key init --label "work-laptop-2026" --hybrid
```

- Keys are generated with OS CSPRNG inside your local OS keychain / encrypted store.
- Immediately save an **encrypted offline backup** of your recovery bundle (never inside a Git repo or public cloud folder).

### Step 2: Export & Share Your Public Key Only
Export only the public verifying key and fingerprint to share or register in `allowed_signers` / GitHub:

```bash
provenance key export --public
```

### Step 3: Sign & Verify Your First Artifact
Verify the round-trip on a sample file before signing production artifacts:

```bash
provenance sign README.md
provenance verify README.md
```

---

## 2. AI Agent Onboarding (MCP / `provenance-gate`)

AI agents interacting with `moonglade-provenance` must follow least-privilege, fail-closed rules:

1. **Zero Raw Key Exposure:** Agents **must never** read, print, log, prompt for, or transmit private keys, seed phrases, or `.env` secrets. All signing goes through governed CLI/MCP tools (`provenance-gate` / `mg-keybroker`).
2. **Verify Before Trusting:** When ingesting canonical documents or external artifacts, run verification first and fail closed on any error:
   - Signature mismatch
   - Expired or revoked key
   - Missing `ML-DSA-65` component in hybrid mode
   - Unexpected domain separation prefix (must match `MOONGLADE-PQC-HYBRID-V1\0` for hybrid payloads)
3. **Scoped Permissions:** Grant agents only the specific signing/verification capabilities required (e.g., UCAN-scoped tokens or explicit human approval gates before releasing/publishing signed tags).
4. **Deterministic Reporting:** Always surface the exact verification result, key fingerprint, algorithm (`Ed25519` or `Ed25519+ML-DSA-65`), and failure reason rather than summarizing silently.

---

## 3. Ongoing Key Lifecycle

| Event | Recommended Practice |
| :--- | :--- |
| **New Device** | Generate a **new per-device key** instead of copying private keys between machines. |
| **Key Rotation** | Add the new public key as active; keep the old public key in `allowed_signers` as **verify-only** so historical proofs remain verifiable. |
| **Upgrade to Hybrid PQC** | Keep existing Ed25519 keys for verifying historical artifacts; issue new signatures with hybrid `Ed25519 + ML-DSA-65`. |
| **Lost / Compromised Device** | Revoke that device's public key immediately; unaffected devices keep working normally. |
| **Verification Failure** | Surface the exact failing check (`signature`, `key status`, `domain prefix`, or `hybrid completeness`) without auto-retrying with weaker verification. |
