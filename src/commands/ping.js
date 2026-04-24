const { MessageFlags, SlashCommandBuilder } = require("discord.js");
const { buildPingCard } = require("../ui/cards");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check the bot latency and uptime."),
  async execute(interaction) {
    const websocketLatency = Math.round(interaction.client.ws.ping);
    const apiLatency = Math.max(0, Date.now() - interaction.createdTimestamp);

    await interaction.reply({
      flags: MessageFlags.IsComponentsV2,
      components: [
        buildPingCard({
          websocketLatency,
          apiLatency,
          uptime: interaction.client.uptime,
        }),
      ],
    });
  },
};
