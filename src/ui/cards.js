const {
  ContainerBuilder,
  LinkButtonBuilder,
  SectionBuilder,
  SeparatorBuilder,
  TextDisplayBuilder,
} = require("discord.js");
const { codeBlock, formatDuration } = require("../utils/format");

function text(content) {
  return new TextDisplayBuilder().setContent(content);
}

function separator() {
  return new SeparatorBuilder().setDivider(true);
}

function section(label, value, accessoryUrl) {
  const sectionBuilder = new SectionBuilder().addTextDisplayComponents(
    text(`**${label}**\n${value}`)
  );

  if (accessoryUrl) {
    sectionBuilder.setLinkButtonAccessory(
      new LinkButtonBuilder({
        label,
        url: accessoryUrl,
      })
    );
  }

  return sectionBuilder;
}

function buildCard({
  accentColor = 0x22c55e,
  title,
  subtitle,
  items = [],
  footer,
  linkLabel,
  linkUrl,
}) {
  const container = new ContainerBuilder().setAccentColor(accentColor);

  container.addTextDisplayComponents(
    text(`# ${title}`),
    text(subtitle)
  );

  if (items.length > 0) {
    container.addSeparatorComponents(separator());

    items.forEach((item, index) => {
      container.addSectionComponents(section(item.label, item.value));
    });
  }

  if (footer) {
    container.addSeparatorComponents(separator());
    container.addTextDisplayComponents(text(`*${footer}*`));
  }

  if (linkLabel && linkUrl) {
    container.addSeparatorComponents(separator());
    container.addSectionComponents(
      section(linkLabel, "Open the Atlas console in a new tab.", linkUrl)
    );
  }

  return container;
}

function buildStartupCard({ botTag }) {
  return buildCard({
    accentColor: 0x38bdf8,
    title: "Mongo Gen Ready",
    subtitle: `Connected as ${botTag}. This bot now speaks in Discord component v2 cards instead of embeds.`,
    items: [
      {
        label: "Look and feel",
        value: "Modern container layouts, clean spacing, and direct action hints.",
      },
      {
        label: "Delivery",
        value: "Generated connection strings are sent in DMs for privacy.",
      },
    ],
    footer: "Slash commands are synced automatically on startup.",
  });
}

function buildProvisioningCard({ commandName, projectName, username }) {
  return buildCard({
    accentColor: 0xf59e0b,
    title: "Provisioning your MongoDB Atlas resources",
    subtitle:
      "Atlas is being asked to create the project, cluster, database user, and access list now.",
    items: [
      {
        label: "Command",
        value: `/${commandName}`,
      },
      {
        label: "Project",
        value: projectName,
      },
      {
        label: "Database user",
        value: username,
      },
      {
        label: "Security note",
        value: "The final connection string will only be delivered in your DMs.",
      },
    ],
    footer: "This can take a few minutes depending on Atlas queue time.",
  });
}

function buildConnectionCard({ projectName, username, password, connectionString }) {
  return buildCard({
    accentColor: 0x22c55e,
    title: "MongoDB Atlas connection ready",
    subtitle:
      "Your private connection details are below. Keep this message safe and do not share the URL publicly.",
    items: [
      {
        label: "Project",
        value: projectName,
      },
      {
        label: "Username",
        value: codeBlock(username),
      },
      {
        label: "Password",
        value: codeBlock(password),
      },
      {
        label: "Connection string",
        value: codeBlock(connectionString),
      },
    ],
    linkLabel: "Atlas Console",
    linkUrl: "https://cloud.mongodb.com",
    footer: "You can paste the connection string directly into your app or MongoDB Compass.",
  });
}

function buildDeliveredCard({ projectName }) {
  return buildCard({
    accentColor: 0x22c55e,
    title: "Delivered to DMs",
    subtitle:
      "The Atlas connection details have been sent privately. Check your direct messages in Discord.",
    items: [
      {
        label: "Project",
        value: projectName,
      },
      {
        label: "Privacy",
        value: "The public channel only receives this confirmation.",
      },
    ],
    footer: "If your DMs are closed, reopen them and run the command again.",
  });
}

function buildFailureCard({ title = "Something went wrong", description }) {
  return buildCard({
    accentColor: 0xef4444,
    title,
    subtitle: description,
    footer: "Try again after checking your config and Atlas credentials.",
  });
}

function buildPingCard({ websocketLatency, apiLatency, uptime }) {
  return buildCard({
    accentColor: websocketLatency < 200 ? 0x22c55e : websocketLatency < 500 ? 0xf59e0b : 0xef4444,
    title: "Latency and uptime",
    subtitle: "A quick health check for the bot process and Discord gateway.",
    items: [
      {
        label: "Websocket latency",
        value: codeBlock(`${websocketLatency} ms`),
      },
      {
        label: "API latency",
        value: codeBlock(`${apiLatency} ms`),
      },
      {
        label: "Uptime",
        value: codeBlock(formatDuration(uptime)),
      },
    ],
    footer: "Lower latency means the bot is reacting faster to Discord events.",
  });
}

function buildMongoStatusCard({ mongoUrl, status, latency, detail }) {
  return buildCard({
    accentColor: status === "online" ? 0x22c55e : 0xef4444,
    title: "MongoDB status check",
    subtitle: detail,
    items: [
      {
        label: "Status",
        value: codeBlock(status),
      },
      {
        label: "Latency",
        value: codeBlock(`${latency} ms`),
      },
      {
        label: "URL",
        value: codeBlock(mongoUrl),
      },
    ],
    footer: "Only use a valid Atlas URI that you own or are authorized to test.",
  });
}

module.exports = {
  buildConnectionCard,
  buildDeliveredCard,
  buildFailureCard,
  buildMongoStatusCard,
  buildPingCard,
  buildProvisioningCard,
  buildStartupCard,
};
