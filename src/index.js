const fs = require("fs");
const path = require("path");
const { loadConfig } = require("./config");
const { createGitHubRequest } = require("./github");
const { generateProof } = require("./primus");

async function main() {
  const repo = process.argv[2] || "primus-labs/zktls-core-sdk";
  const config = loadConfig();
  const { request, reveal } = createGitHubRequest(repo);

  console.log("Primus zkTLS Verification Lab");
  console.log("--------------------------------");
  console.log(`Repository: ${repo}`);
  console.log("Generating attestation...");

  const result = await generateProof(config, request, reveal);

  console.log("--------------------------------");
  console.log("Attestation:", result.verified ? "VERIFIED" : "FAILED");
  console.log("Tampered copy accepted:", result.tamperAccepted);

  if (result.tamperAccepted) {
    throw new Error("Tamper detection failed");
  }

  const outputDir = path.join(__dirname, "..", "proofs");
  fs.mkdirSync(outputDir, { recursive: true });

  const filename = `attestation-${Date.now()}.json`;
  const outputPath = path.join(outputDir, filename);

  fs.writeFileSync(outputPath, JSON.stringify(result.attestation, null, 2), {\n    encoding: "utf8",\n    mode: 0o600,\n    flag: "wx"\n  });
  console.log(`Proof saved: proofs/${filename}`);
}

main().catch((error) => {
  console.error("Application failed:", error.code || "", error.message);
  process.exitCode = 1;
});
