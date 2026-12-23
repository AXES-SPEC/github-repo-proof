const test = require("node:test");
const assert = require("node:assert/strict");
const { generateProof } = require("../src/primus");

function createMockPrimus(options = {}) {
  const calls = [];
  const originalAttestation = {
    data: JSON.stringify({ full_name: "facebook/react", stars: "100" }),
    signature: "mock-signature"
  };

  class MockPrimus {
    async init(appId, appSecret, mode) {
      calls.push(["init", appId, appSecret, mode]);
    }

    generateRequestParams(request, reveal) {
      calls.push(["generateRequestParams", request, reveal]);
      return {
        setAttMode(mode) {
          calls.push(["setAttMode", mode]);
        }
      };
    }

    async startAttestation() {
      calls.push(["startAttestation"]);
      return originalAttestation;
    }

    verifyAttestation(attestation) {
      calls.push(["verifyAttestation", attestation]);
      if (options.rejectOriginal && attestation === originalAttestation) {
        return false;
      }
      return attestation.data === originalAttestation.data;
    }

    async close() {
      calls.push(["close"]);
    }
  }

  return { MockPrimus, calls, originalAttestation };
}

test("generates proof, verifies original and rejects tampered data", async () => {
  const { MockPrimus, calls, originalAttestation } = createMockPrimus();
  const result = await generateProof(
    { appId: "test-id", appSecret: "test-secret" },
    { url: "https://api.github.com/repos/facebook/react" },
    [{ keyName: "full_name", parseType: "json", parsePath: "$.full_name" }],
    MockPrimus
  );

  assert.equal(result.attestation, originalAttestation);
  assert.equal(result.verified, true);
  assert.equal(result.tamperAccepted, false);
  assert.deepEqual(calls[0], ["init", "test-id", "test-secret", "wasm"]);
  assert.deepEqual(calls.at(-1), ["close"]);
});

test("rejects an invalid original attestation and still closes the client", async () => {
  const { MockPrimus, calls } = createMockPrimus({ rejectOriginal: true });

  await assert.rejects(
    generateProof(
      { appId: "test-id", appSecret: "test-secret" },
      { url: "https://api.github.com/repos/facebook/react" },
      [],
      MockPrimus
    ),
    /Attestation verification failed/
  );

  assert.deepEqual(calls.at(-1), ["close"]);
});
