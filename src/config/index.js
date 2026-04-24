const fs = require("node:fs");
const path = require("node:path");

function readJsonConfig() {
  const candidates = [
    path.join(process.cwd(), "config.json"),
    path.join(__dirname, "..", "..", "config.json"),
  ];

  for (const filePath of candidates) {
    if (!fs.existsSync(filePath)) {
      continue;
    }

    try {
      const contents = fs.readFileSync(filePath, "utf8");
      return JSON.parse(contents);
    } catch (error) {
      throw new Error(`Failed to read config file at ${filePath}: ${error.message}`);
    }
  }

  return {};
}

const fileConfig = readJsonConfig();

function pick(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }

  return "";
}

module.exports = {
  token: pick(process.env.BOT_TOKEN, process.env.DISCORD_TOKEN, fileConfig.token),
  clientId: pick(process.env.CLIENT_ID, fileConfig.clientId),
  atlasPublicKey: pick(
    process.env.ATLAS_PUBLIC_KEY,
    fileConfig.public_key,
    fileConfig.atlasPublicKey
  ),
  atlasPrivateKey: pick(
    process.env.ATLAS_PRIVATE_KEY,
    fileConfig.private_key,
    fileConfig.atlasPrivateKey
  ),
  atlasOrgId: pick(process.env.ATLAS_ORG_ID, fileConfig.org_Id, fileConfig.atlasOrgId),
  atlasRegion: pick(process.env.ATLAS_REGION, fileConfig.atlasRegion, "US_EAST_1"),
  projectPrefix: pick(process.env.ATLAS_PROJECT_PREFIX, fileConfig.projectPrefix, "mongo-gen"),
};
