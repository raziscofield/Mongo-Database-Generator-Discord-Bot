const { MessageFlags, SlashCommandBuilder } = require("discord.js");
const { MongoClient } = require("mongodb");
const { buildMongoStatusCard, buildFailureCard } = require("../ui/cards");

function createCommand() {
  return new SlashCommandBuilder()
    .setName("mongo-status")
    .setDescription("Check whether a MongoDB connection string is reachable.")
    .addStringOption((option) =>
      option
        .setName("mongo-url")
        .setDescription("A MongoDB Atlas connection string")
        .setRequired(true)
    );
}

module.exports = {
  data: createCommand(),
  async execute(interaction) {
    const mongoUrl = interaction.options.getString("mongo-url", true).trim();

    if (!/^mongodb(\+srv)?:\/\//i.test(mongoUrl)) {
      await interaction.reply({
        flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
        components: [
          buildFailureCard({
            title: "Invalid MongoDB URL",
            description: "Please provide a valid `mongodb://` or `mongodb+srv://` connection string.",
          }),
        ],
      });

      return;
    }

    const startedAt = Date.now();
    const client = new MongoClient(mongoUrl, {
      serverSelectionTimeoutMS: 5000,
    });

    try {
      await client.connect();
      await client.db().admin().ping();

      await interaction.reply({
        flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
        components: [
          buildMongoStatusCard({
            mongoUrl,
            status: "online",
            latency: Date.now() - startedAt,
            detail: "The MongoDB server responded successfully to a ping request.",
          }),
        ],
      });
    } catch (error) {
      await interaction.reply({
        flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
        components: [
          buildMongoStatusCard({
            mongoUrl,
            status: "offline",
            latency: Date.now() - startedAt,
            detail:
              "The connection string could not be reached. The server may be offline, blocked, or the credentials may be wrong.",
          }),
        ],
      });
    } finally {
      await client.close().catch(() => {});
    }
  },
};
