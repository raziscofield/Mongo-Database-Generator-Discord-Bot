const { MessageFlags, SlashCommandBuilder } = require("discord.js");
const config = require("../config");
const { provisionMongoAtlas } = require("../services/atlas");
const { buildProjectName } = require("../utils/credentials");
const {
  buildConnectionCard,
  buildDeliveredCard,
  buildFailureCard,
  buildProvisioningCard,
} = require("../ui/cards");

function createCommand() {
  return new SlashCommandBuilder()
    .setName("custom-gen")
    .setDescription("Generate a MongoDB Atlas database with your own username and password.")
    .addStringOption((option) =>
      option
        .setName("username")
        .setDescription("Your desired Atlas database username")
        .setRequired(true)
    )
    .addStringOption((option) =>
      option
        .setName("password")
        .setDescription("Your desired Atlas database password")
        .setRequired(true)
    );
}

module.exports = {
  data: createCommand(),
  async execute(interaction) {
    const username = interaction.options.getString("username", true).trim();
    const password = interaction.options.getString("password", true).trim();
    const projectName = buildProjectName(username, config.projectPrefix);

    await interaction.deferReply({
      flags: MessageFlags.Ephemeral,
    });

    await interaction.editReply({
      flags: MessageFlags.IsComponentsV2,
      components: [
        buildProvisioningCard({
          commandName: "custom-gen",
          projectName,
          username,
        }),
      ],
    });

    try {
      const result = await provisionMongoAtlas({
        projectName,
        username,
        password,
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
              username,
              password,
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
