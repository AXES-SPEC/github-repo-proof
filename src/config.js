function loadConfig() {
  const appId = process.env.PRIMUS_APP_ID;
  const appSecret = process.env.PRIMUS_APP_SECRET;

  if (!appId || !appSecret) {
    throw new Error("Primus credentials are missing");
  }

  return { appId, appSecret };
}

module.exports = { loadConfig };
