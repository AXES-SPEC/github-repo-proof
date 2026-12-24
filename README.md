# Primus zkTLS Verification Lab

A Node.js demonstration project exploring how Primus zkTLS can attest to selected fields from a public GitHub repository API response.

The initial proof of concept requested a repository's `full_name` and `stargazers_count`, verified the returned attestation, and checked that changing the attested data caused signature verification to fail.

> **Current status:** The initial end-to-end proof succeeded in this development environment. Subsequent attempts have been blocked by a connection failure to the production Primus algorithm proxy (`api2.padolabs.org`). The project code is published, but a fresh successful attestation could not be reproduced during the latest testing. See [Known service issue](#known-service-issue).

For a concise overview of implementation, evidence, test results, and known limitations, see the [Submission Summary](SUBMISSION.md).

## What it demonstrates

- Uses the Primus zkTLS Core SDK from a Node.js application
- Builds a request to the public GitHub repository API
- Selects `full_name` and `stargazers_count` for attestation
- Verifies the attestation signature with the SDK
- Modifies a copy of the attested data to test tamper detection
- Saves successful attestation output locally as JSON

This is an experimental developer proof of concept, not a production verification service.

## Project structure

```text
github-repo-proof/
├── .github/
│   └── workflows/
│       └── node-ci.yml
├── .env.example
├── .gitignore
├── EVALUATION-GUIDE.md
├── LICENSE
├── package.json
├── package-lock.json
├── README.md
├── SECURITY-RESEARCH.md
├── SUBMISSION.md
├── proofs/
│   └── .gitkeep
├── src/
│   ├── config.js
│   ├── github.js
│   ├── index.js
│   └── primus.js
└── test/
    ├── github.test.js
    └── primus.test.js
```

## Requirements

- Node.js 20.6 or later (the scripts use Node's `--env-file` option)
- npm
- A Primus Developer Hub application with an App ID and App Secret
- Network access to the Primus production services

## Setup

1. Clone the repository and enter the project directory

   ```bash
   git clone https://github.com/AXES-SPEC/github-repo-proof.git
   cd github-repo-proof
   ```

2. Install the exact dependency versions recorded in the lockfile

   ```bash
   npm ci
   ```

3. Create your local environment file

   ```bash
   cp .env.example .env
   chmod 600 .env
   ```

4. Add your own Primus credentials to `.env`

   ```env
   PRIMUS_APP_ID=your_primus_app_id
   PRIMUS_APP_SECRET=your_primus_app_secret
   ```

   Never commit or share your real `.env` file. It is excluded by `.gitignore`.

## Run the proof

Run against the default repository:

```bash
npm start
```

Or specify another public GitHub repository using `owner/repo`:

```bash
npm start -- facebook/react
```

A successful run should report a verified attestation, show whether the modified copy was accepted, and save the attestation JSON under `proofs/`.

## Verification and tamper test

The application calls the SDK's `verifyAttestation()` method on the returned attestation. It then creates a modified copy with deliberately changed data and verifies that copy.

Expected security check:

- Original attestation: verification succeeds
- Modified attestation data: verification fails

The test only demonstrates the SDK's signature verification behaviour for this returned object. It does not independently validate every claim about the upstream website or guarantee that a website's data is truthful.

## Development notes

The code is separated into small modules:

- `config.js` loads the application credentials from environment variables
- `github.js` validates the repository identifier and builds the GitHub API request and reveal fields
- `primus.js` initializes the SDK, requests an attestation, verifies it, and performs the tamper test
- `index.js` coordinates the workflow and writes the output file

Run the offline unit tests with:

```bash
npm test
```

The tests cover repository identifier validation, GitHub API request/reveal-field construction, and the Primus verification flow using a mock client. They do not contact GitHub or the Primus network, so they can run while the Primus proxy endpoint is unavailable. The mocked tests validate application control flow; they do not cryptographically verify a real Primus attestation.

Run JavaScript syntax checks with:

```bash
npm run check:syntax
```

## Known service issue

During development, the first end-to-end run completed successfully:

- Primus WASM initialized
- The SDK returned an attestation
- Signature verification succeeded
- A modified copy was rejected
- The attestation was saved locally

In later runs, both the original script and modular implementation failed with:

- `TlsNetworkError 10004: connect to proxy error`
- `PrimusServerNetworkError 10003: connect to pado error`

The production node-list endpoint `https://api.padolabs.org/public/algo/nodes` remained reachable and returned `api2.padolabs.org` as the only algorithm and proxy domain. However, TCP connections to that host on port 443 were refused during the recorded connectivity checks.

This points to a production proxy endpoint or network-path availability issue. It has not been conclusively established whether the cause is on the service side or an upstream network path. No alternative production node was returned by the node-list API during these checks.

The project does not hard-code a workaround or claim that the service issue has been resolved. Re-run the proof when the Primus endpoint is available.

## Security

- Keep your real credentials in `.env`
- Do not commit `.env`, generated proof JSON, or `node_modules/`
- Use your own Primus Developer Hub credentials
- Review generated attestations before sharing them publicly
- Generated attestation files are created with owner-only permissions (`0600`) on supported Unix systems
- Repository identifiers are validated before being inserted into the GitHub API URL

### Dependency audit note

The project pins the transitive `ws` dependency to `8.23.4` using an npm override. This removes the affected `ws` versions reported by the earlier audit.

The remaining cryptographic dependency concern is `elliptic@6.6.1`, pulled in through the SDK's `ethers@5` dependency chain. GitHub's advisory for CVE-2025-14505 lists versions through `6.6.1` as affected and currently lists no official patched version.

A community-maintained fork, `@mapped/elliptic`, publishes patched-version claims, but it is not the official upstream package. The upstream fix pull request remains open, and its proposed changes have received technical objections. This project does not adopt the fork or force a replacement without independent compatibility and cryptographic testing, particularly because this dependency is used in a signing-key path.

This is a documented upstream dependency risk, not a claim that the dependency is risk-free or that the community fork is unsafe. Reassess when an official upstream fix or a sufficiently reviewed, tested replacement is available.

## Security research

See [SECURITY-RESEARCH.md](SECURITY-RESEARCH.md) for the investigation of the transitive `elliptic` dependency, the community fork compatibility tests, limitations, and the decision not to replace the dependency without reproducible security validation.

## License

MIT
