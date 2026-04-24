const { MessageFlags, SlashCommandBuilder } = require("discord.js");
const config = require("../config");
const { provisionMongoAtlas } = require("../services/atlas");
const { buildProjectName, createRandomCredentials } = require("../utils/credentials");
const {
  buildConnectionCard,
  buildDeliveredCard,
  buildFailureCard,
  buildProvisioningCard,
} = require("../ui/cards");

function createCommand() {
  return new SlashCommandBuilder()
    .setName("gen")
    .setDescription("Generate a MongoDB Atlas database and send the result to your DMs.");
}

module.exports = {
  data: createCommand(),
  async execute(interaction) {
    const credentials = createRandomCredentials("mongo");
    const projectName = buildProjectName(interaction.user.username, config.projectPrefix);

    await interaction.deferReply({
      flags: MessageFlags.Ephemeral,
    });

    await interaction.editReply({
      flags: MessageFlags.IsComponentsV2,
      components: [
        buildProvisioningCard({
          commandName: "gen",
          projectName,
          username: credentials.username,
        }),
      ],
    });

    try {
      const result = await provisionMongoAtlas({
        projectName,
        username: credentials.username,
        password: credentials.password,
        auth: {
          publicKey: config.atlasPublicKey,
          privateKey: config.atlasPrivateKey,
        },
        orgId: config.atlasOrgId,
        region: config.atlasRegion,
      });

      try {
        await interaction.user.send({
          flags: MessageFlags.IsComponentsV2,
          components: [
            buildConnectionCard({
              projectName,
              username: credentials.username,
              password: credentials.password,
              connectionString: result.connectionString,
            }),
          ],
        });
      } catch (dmError) {
        throw new Error(
          "I created the MongoDB resources, but I could not DM you the connection details. Please enable direct messages and try again."
        );
      }

      await interaction.editReply({
        flags: MessageFlags.IsComponentsV2,
        components: [buildDeliveredCard({ projectName })],
      });
    } catch (error) {
      await interaction.editReply({
        flags: MessageFlags.IsComponentsV2,
        components: [
          buildFailureCard({
            title: "Generation failed",
            description: error.message || "Atlas provisioning failed.",
          }),
        ],
      });
    }
  },
};
