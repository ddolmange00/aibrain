# Agent OS receipt v1 security boundary

AIbrain accepts an Agent OS export only after envelope, registry scope, signature,
payload digest, time window, and replay-chain verification. Receipt state lives in
`agent-os-receipts-v1.sqlite3`; accepted trusted envelope bytes, the rendered
projection, nonce, and replay cursor are committed in one `BEGIN IMMEDIATE`
transaction.

## v0 trust policy

- Only a `service-isolated` registry key whose fingerprint exactly matches the
  out-of-band compiled pin may produce `trusted-baseline`.
- No trusted fingerprint is installed by this change. Without a compiled pin,
  a valid signature remains `signed-untrusted` and all growth metrics remain zero.
- `trusted-baseline` is limited to a full, zero-knowledge export. Positive
  knowledge, evidence, or review-queue records are rejected until event proof,
  RBAC, and artifact verification contracts exist.
- Observed-untrusted streams keep bounded replay cursor and nonce state, but do
  not persist attacker-controlled full envelope or projection blobs.
- A missing or expired primary may show the latest trusted cached projection only
  as `stale-receipt`; every growth metric is forced to zero. Signature, chain,
  registry, or receipt-integrity failures never use this fallback.

## Resource limits

Envelope 4 MiB, decoded payload 2 MiB, registry 256 KiB, projection 3 MiB,
JSON depth 32, JSON nodes 100,000, individual payload/projection strings 16 KiB,
registry keys 64, export TTL 15 minutes, trusted streams 256,
observed-untrusted streams 32, nonces per stream 4,096, and trusted receipts per
stream 64. A saturated nonce history fails closed and requires a new epoch.

## Migration and deferred work

The former `agent-os-replay-state-v1.json` is never auto-migrated, opened as
SQLite, or overwritten. An installer must retire it recoverably before the new
stream starts at sequence 1.

Root-signed registry authenticity/rotation (I1/I5) is deferred. Until that work
and an out-of-band production pin are installed, registry text alone cannot
elevate trust. Cross-language I4 coverage is limited to the checked-in, public
development-key Node exporter seq1/seq2 golden fixtures.
