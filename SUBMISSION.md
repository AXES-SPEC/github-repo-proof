# Submission Summary — Primus zkTLS Verification Lab

## Project overview

The Primus zkTLS Verification Lab is an experimental Node.js proof of concept that requests an attestation for selected fields from a public GitHub repository API response.

The application is designed to:
1. Validate a GitHub repository identifier.
2. Build a request for the public GitHub API.
3. Select the repository's `full_name` and `stargazers_count` fields.
4. Request an attestation through `@primuslabs/zktls-core-sdk`.
5. Verify the returned attestation with the SDK.
6. Modify a copy of the attested data and check that verification rejects it.
7. Save successful proof output locally with restrictive file permissions.

## Implementation

- Node.js application split into configuration, GitHub request construction, Primus integration, and orchestration modules.
- Input validation and offline unit tests for repository identifiers, request construction, and the Primus verification control flow using a mock client.
- Environment-based credential handling; real credentials are not included in the repository.
- Generated proof JSON, local attestation evidence, the local audit report, and local secrets are excluded from version control.
- GitHub Actions runs syntax checks and unit tests on Node.js 20 and 22.

## Evidence and validation

- An initial live end-to-end run succeeded during development: the SDK initialized, returned an attestation, verified its signature, rejected a modified copy, and saved the output locally.
- On 24 December 2026, the clean repository clone installed successfully with `npm ci`; `npm run check:syntax` passed and all 8 unit tests passed (0 failures, 0 skipped).
- The same local `npm ci` audit reported 15 low-severity findings and no moderate, high, or critical findings. The transitive elliptic advisory remains documented as an unresolved dependency risk; no unreviewed dependency changes were applied.
- GitHub Actions run #36, triggered by final repository commit `2bafd8559fba865342cd70020883b76a968f2abc`, completed successfully. Both Node.js 20.x and 22.x jobs passed dependency installation, syntax checks, and unit tests: [run #36](https://github.com/AXES-SPEC/github-repo-proof/actions/runs/51596909314).
- The preceding README documentation update also passed on both Node.js versions in [run #35](https://github.com/AXES-SPEC/github-repo-proof/actions/runs/51590542735). Earlier workflow runs #31 and #32 passed as well.
- Later live runs could not be reproduced because connections to the configured Primus algorithm proxy failed. The additional endpoint diagnostics are recorded in the [Security Research Report](SECURITY-RESEARCH.md#10-live-primus-endpoint-connectivity-observations).
- On 23 December 2026, the public node-discovery API returned HTTP 200 and advertised `api2.padolabs.org`. That hostname resolved, but TCP port 443 refused connections from the test network. The development hostname accepted TCP connections, while requests to its tested `/algoproxy` and `/algorithm` routes returned HTTP 502.
- These observations support an endpoint/connectivity problem as the leading explanation for the failed live runs. They do not prove a global Primus/Pado outage, and they do not completely exclude an authentication issue.
- The offline unit tests and CI pipeline validate project code, request construction, and mocked Primus verification control flow; they do not replace a live Primus attestation.

## Security research

The accompanying [Security Research Report](SECURITY-RESEARCH.md) investigates the transitive `elliptic@6.6.1` dependency and the community-maintained `@mapped/elliptic` fork.

The research includes:
- Dependency-path identification and advisory context.
- Source-level comparison of the ECDSA nonce truncation logic.
- Isolated ECDSA, ethers, and synthetic Primus SDK compatibility checks.
- A helper-level P-521 leading-zero regression test.
- Reproducibility limitations in the fork's published npm package.
- Live production and development endpoint connectivity observations from 23 December 2026.

The fork was not adopted. The helper-level test does not force the RFC 6979 edge case through a complete ECDSA signing operation, and the synthetic Primus test does not establish compatibility with genuine production attestations.

## Known limitations

- A fresh live Primus attestation could not be reproduced during the latest development attempts because of the observed proxy connection issue.
- The endpoint tests were run from one network and one time window; they do not establish a global service outage.
- The current offline unit tests do not exercise the live Primus service or cryptographically verify a production attestation.
- The security investigation is not a formal cryptographic audit or a complete exploit reproduction.
- The upstream `elliptic` dependency risk remains documented and unresolved in the current dependency tree.

## Reproduction

See the [README](README.md) for prerequisites, credential setup, execution commands, expected verification behaviour, and the known service issue.

Repository: https://github.com/AXES-SPEC/github-repo-proof

## Scope of claims

This submission demonstrates an implemented integration workflow, signature-verification and tamper-check logic, automated offline tests, and a documented dependency-security investigation. It does not claim production readiness, uninterrupted Primus service availability, a complete cryptographic audit, a globally confirmed Primus/Pado outage, or a fully resolved transitive dependency vulnerability.
