const { PrimusCoreTLS } = require("@primuslabs/zktls-core-sdk");

async function generateProof(config, request, reveal) {
  const zk = new PrimusCoreTLS();

  try {
    await zk.init(config.appId, config.appSecret, "wasm");

    const task = zk.generateRequestParams(request, reveal);

    task.setAttMode({
      algorithmType: "proxytls",
      resultType: "plain"
    });

    const attestation = await zk.startAttestation(task);
    const verified = zk.verifyAttestation(attestation);

    if (!verified) {
      throw new Error("Attestation verification failed");
    }

    const tampered = {
      ...attestation,
      data: JSON.stringify({
        full_name: "fake/repository",
        stars: "999999"
      })
    };

    const tamperAccepted = zk.verifyAttestation(tampered);

    return {
      attestation,
      verified,
      tamperAccepted
    };
  } finally {
    await zk.close();
  }
}

module.exports = { generateProof };
