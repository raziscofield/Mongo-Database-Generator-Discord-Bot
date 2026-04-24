const fs = require("node:fs");
const path = require("node:path");
const {
  ActivityType,
  Client,
  Collection,
  Events,
  GatewayIntentBits,
  MessageFlags,
} = require("discord.js");
const { REST } = require("@discordjs/rest");
const { Routes } = require("discord-api-types/v10");
const config = require("./config");

const commandsDirectory = path.join(__dirname, "commands");

function loadCommands(client) {
  const commandFiles = fs
    .readdirSync(commandsDirectory)
    .filter((file) => file.endsWith(".js"));

  const commandPayloads = [];

  for (const file of commandFiles) {
    const command = require(path.join(commandsDirectory, file));

    if (!command?.data || typeof command.execute !== "function") {
      throw new Error(`Command file ${file} is missing data or execute()`);
    }

    client.commands.set(command.data.name, command);
    commandPayloads.push(command.data.toJSON());
  }

  return commandPayloads;
}

async function registerCommands(commandPayloads) {
  const rest = new REST({ version: "10" }).setToken(config.token);

  await rest.put(Routes.applicationCommands(config.clientId), {
    body: commandPayloads,
  });
}

async function startBot() {
  if (!config.token) {
    throw new Error("Missing Discord bot token. Set token in config.json.");
  }

  if (!config.clientId) {
    throw new Error("Missing clientId. Set clientId in config.json.");
  }

  if (!config.atlasPublicKey || !config.atlasPrivateKey || !config.atlasOrgId) {
    throw new Error(
      "Missing Atlas credentials. Set public_key, private_key, and org_Id in config.json."
    );
  }

  const client = new Client({
    intents: [GatewayIntentBits.Guilds],
  });

  client.commands = new Collection();

  const commandPayloads = loadCommands(client);

  client.once(Events.ClientReady, async (readyClient) => {
    console.log(`Logged in as ${readyClient.user.tag}`);

    readyClient.user.setPresence({
      activities: [
        {
          name: "MongoDB Atlas generator",
          type: ActivityType.Playing,
        },
      ],
      status: "online",
    });

    try {
      await registerCommands(commandPayloads);
      console.log("Slash commands synced successfully.");
    } catch (error) {
      console.error("Failed to register slash commands:", error);
    }
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) {
      return;
    }

    const command = client.commands.get(interaction.commandName);

    if (!command) {
      return;
    }

    try {
      await command.execute(interaction, {
        config,
        client,
      });
    } catch (error) {
      console.error(`Command failed: /${interaction.commandName}`, error);

      const fallbackCard = require("./ui/cards").buildFailureCard({
        title: "Command failed",
        description:
          "Something went wrong while running that command. Check the console for the full error.",
      });

      const replyOptions = {
        flags: MessageFlags.IsComponentsV2,
        components: [fallbackCard],
      };

      if (interaction.deferred || interaction.replied) {
        await interaction.editReply(replyOptions);
      } else {
        await interaction.reply({
          ...replyOptions,
          flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
        });
      }
    }
  });

  await client.login(config.token);
}

startBot().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

module.exports = {
  startBot,
};
