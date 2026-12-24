# Evaluator Guide — Primus zkTLS Verification Lab

## Repository

https://github.com/AXES-SPEC/github-repo-proof

This guide provides a short route for reviewing and reproducing the project. Read this alongside [SUBMISSION.md](SUBMISSION.md) and [SECURITY-RESEARCH.md](SECURITY-RESEARCH.md).

## 1. Review the implementation

Recommended reading order:

1. [README.md](README.md) — project purpose, setup, and execution.
2. [src/github.js](src/github.js) — repository input validation and GitHub request/reveal-field construction.
3. [src/primus.js](src/primus.js) — SDK initialization, attestation request, signature verification, and tamper check.
4. [src/index.js](src/index.js) — application workflow and local proof output.
5. [test/](test/) — offline automated tests.
6. [SECURITY-RESEARCH.md](SECURITY-RESEARCH.md) — dependency investigation and endpoint diagnostics.

## 2. Reproduce the offline checks

Requirements: Node.js 20.6 or later and npm.

```bash
git clone https://github.com/AXES-SPEC/github-repo-proof.git
cd github-repo-proof
npm ci
npm run check:syntax
npm test
```

The tests do not require Primus credentials or network access to Primus. They validate input handling, request construction, and mocked integration control flow.

The local validation performed on 24 December 2026 completed successfully: dependency installation and syntax checks passed, and all 8 unit tests passed (0 failures, 0 skipped).

The GitHub Actions workflow runs `npm ci`, syntax checks, and tests on Node.js 20.x and 22.x. The implementation checks in run #36 passed on both matrix jobs:

https://github.com/AXES-SPEC/github-repo-proof/actions/runs/51596909314

The subsequent documentation updates also passed CI:

- Run #37 — submission documentation update: passed.
  https://github.com/AXES-SPEC/github-repo-proof/actions/runs/51598389835
- Run #38 — evaluator guide documentation update: passed on Node.js 20.x and 22.x. **This is the latest recorded CI run.**
  https://github.com/AXES-SPEC/github-repo-proof/actions/runs/51598420766

The latest repository commit recorded for this submission is `b72c549cf214efd63d1e836e3ac9b0a0d33c1e91`.

## 3. Optional live demonstration

A live run requires the submitter's own Primus Developer Hub credentials and connectivity to Primus production services.

1. Copy `.env.example` to `.env`.
2. Set `PRIMUS_APP_ID` and `PRIMUS_APP_SECRET` locally.
3. Restrict the file permissions with `chmod 600 .env`.
4. Run `npm start`.

Never commit or share `.env`. A successful live run should verify the returned attestation, reject a modified copy, and save the proof JSON under `proofs/`. Generated proof files are intentionally excluded from version control.

**Live-service status at the time of submission:** a fresh live attestation could not be reproduced in the latest test window. The discovery API responded, but the advertised production proxy refused TCP connections on port 443; the tested development routes returned HTTP 502. See Section 10 of [SECURITY-RESEARCH.md](SECURITY-RESEARCH.md). These observations do not establish a global outage.

## 4. How to interpret the evidence

- The initial development run completed the live attestation, SDK signature-verification, and tamper-rejection flow.
- The committed automated tests are offline tests. Mocked Primus tests are not cryptographic verification of a real production attestation.
- The isolated elliptic/ethers compatibility checks are research experiments, not proof that the community fork is production-safe.
- The helper-level P-521 leading-zero test is not a complete RFC 6979 signing-path exploit reproduction.
- The dependency advisory remains documented; the community fork was not adopted.

## 5. Submission scope

This project is an experimental proof of concept and security investigation. It is not presented as production-ready software, a formal cryptographic audit, a globally confirmed Primus/Pado outage report, or a complete remediation of the transitive elliptic advisory.
