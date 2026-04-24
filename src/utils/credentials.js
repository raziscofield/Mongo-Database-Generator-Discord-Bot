const crypto = require("node:crypto");
const { slugify } = require("./format");

function createRandomCredentials(prefix = "mongo") {
  const suffix = crypto.randomBytes(4).toString("hex");

  return {
    username: `${slugify(prefix, "mongo")}_${suffix}`.slice(0, 20),
    password: crypto.randomBytes(18).toString("base64url"),
  };
}

function buildProjectName(seed, fallbackPrefix = "mongo-gen") {
  const base = slugify(seed, fallbackPrefix);
  const suffix = crypto.randomBytes(2).toString("hex");

  return `${base}-${suffix}`.slice(0, 40);
}

module.exports = {
  buildProjectName,
  createRandomCredentials,
};
