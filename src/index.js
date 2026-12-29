require("dotenv").config();

const mineflayer = require("mineflayer");
const {
  Client,
  GatewayIntentBits,
  REST,
  Routes,
  SlashCommandBuilder,
  ActivityType
} = require("discord.js");

const required = [
  "DISCORD_TOKEN",
  "DISCORD_CLIENT_ID",
  "DISCORD_GUILD_ID",
  "DISCORD_ADMIN_ID",
  "MC_HOST",
  "MC_PORT",
  "MC_USERNAME"
];

const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error("Lipsesc setările necesare:", missing.join(", "));
  process.exit(1);
}

const config = {
  host: process.env.MC_HOST,
  port: Number(process.env.MC_PORT),
  username: process.env.MC_USERNAME,
  auth: process.env.MC_AUTH || "offline",
  version: process.env.MC_VERSION === "false"
    ? false
    : (process.env.MC_VERSION || false)
};

if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
  console.error("MC_PORT trebuie să fie un port valid.");
  process.exit(1);
}

const discord = new Client({ intents: [GatewayIntentBits.Guilds] });

let bot = null;
let reconnectTimer = null;
let reconnectAttempts = 0;
let manuallyStopped = true;
let connecting = false;
let lastError = "Nicio eroare.";

const command = new SlashCommandBuilder()
  .setName("bot")
  .setDescription("Controlează botul Minecraft")
  .addSubcommand(s => s.setName("on").setDescription("Conectează botul la server"))
  .addSubcommand(s => s.setName("off").setDescription("Deconectează botul"))
  .addSubcommand(s => s.setName("status").setDescription("Arată starea botului"))
  .addSubcommand(s => s.setName("restart").setDescription("Reconectează botul"));

function isConnected() {
  return Boolean(bot && bot.player && bot.entity);
}

function clearReconnect() {
  if (reconnectTimer) clearTimeout(reconnectTimer);
  reconnectTimer = null;
}

function scheduleReconnect() {
  if (manuallyStopped || reconnectTimer) return;

  const delay = Math.min(60000, 5000 * Math.pow(2, reconnectAttempts));
  reconnectAttempts = Math.min(reconnectAttempts + 1, 4);

  console.log("Reconectare programată în " + Math.round(delay / 1000) + " secunde.");

  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectMinecraft();
  }, delay);
}

function disconnectMinecraft() {
  clearReconnect();
  const oldBot = bot;
  bot = null;
  connecting = false;

  if (oldBot) {
    try {
      oldBot.quit("Bot oprit din Discord");
    } catch {}
  }
}

function connectMinecraft() {
  if (manuallyStopped || connecting || isConnected()) return;

  clearReconnect();
  connecting = true;
  console.log("Conectare la " + config.host + ":" + config.port + "...");

  try {
    const current = mineflayer.createBot({
      host: config.host,
      port: config.port,
      username: config.username,
      auth: config.auth,
      version: config.version
    });

    bot = current;

    current.once("login", () => {
      console.log("Autentificarea Minecraft a reușit; se așteaptă intrarea în lume.");
    });

    current.once("spawn", () => {
      if (bot !== current) return;
      connecting = false;
      reconnectAttempts = 0;
      lastError = "Nicio eroare.";
      console.log("Botul a intrat în lume și este conectat.");
    });

    current.on("kicked", (reason) => {
      lastError = typeof reason === "string" ? reason : JSON.stringify(reason);
      console.warn("Bot dat afară:", lastError);
    });

    current.on("error", (error) => {
      lastError = error.message || String(error);
      console.error("Eroare Minecraft:", lastError);
    });

    current.once("end", (reason) => {
      console.warn("Conexiunea Minecraft s-a închis:", reason || "fără detalii");
      if (bot !== current) return;

      bot = null;
      connecting = false;
      scheduleReconnect();
    });
  } catch (error) {
    lastError = error.message || String(error);
    connecting = false;
    console.error("Nu s-a putut porni conexiunea:", lastError);
    scheduleReconnect();
  }
}

function statusText() {
  if (isConnected()) {
    return "🟢 Conectat la **" + config.host + ":" + config.port +
      "** ca **" + config.username + "**.";
  }

  if (connecting) return "🟡 Se conectează la serverul Minecraft...";

  if (!manuallyStopped) {
    return "🟠 Deconectat. Reconectarea automată este activă.\nUltima eroare: " + lastError;
  }

  return "🔴 Oprit. Folosește /bot on pentru conectare.";
}

discord.once("ready", async () => {
  console.log("Discord conectat ca " + discord.user.tag);
  discord.user.setActivity("Minecraft server", { type: ActivityType.Watching });

  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);

  try {
    await rest.put(
      Routes.applicationGuildCommands(
        process.env.DISCORD_CLIENT_ID,
        process.env.DISCORD_GUILD_ID
      ),
      { body: [command.toJSON()] }
    );
    console.log("Comanda /bot a fost înregistrată în serverul Discord.");
  } catch (error) {
    console.error("Nu am putut înregistra /bot:", error);
  }
});

discord.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== "bot") return;

  if (interaction.user.id !== process.env.DISCORD_ADMIN_ID) {
    return interaction.reply({
      content: "⛔ Nu ai permisiunea să controlezi botul.",
      ephemeral: true
    });
  }

  if (process.env.DISCORD_CHANNEL_ID && interaction.channelId !== process.env.DISCORD_CHANNEL_ID) {
    return interaction.reply({
      content: "Folosește comenzile botului în canalul Discord configurat.",
      ephemeral: true
    });
  }

  const action = interaction.options.getSubcommand();

  if (action === "on") {
    if (!manuallyStopped && (connecting || isConnected())) {
      return interaction.reply({ content: statusText(), ephemeral: true });
    }

    manuallyStopped = false;
    reconnectAttempts = 0;
    clearReconnect();
    connectMinecraft();

    return interaction.reply({
      content: "🟡 Am pornit încercarea de conectare. Verifică /bot status în câteva secunde.",
      ephemeral: true
    });
  }

  if (action === "off") {
    manuallyStopped = true;
    disconnectMinecraft();
    return interaction.reply({
      content: "🔴 Botul Minecraft a fost oprit.",
      ephemeral: true
    });
  }

  if (action === "restart") {
    manuallyStopped = false;
    disconnectMinecraft();
    reconnectAttempts = 0;
    connectMinecraft();

    return interaction.reply({
      content: "🔄 Am repornit conexiunea Minecraft.",
      ephemeral: true
    });
  }

  return interaction.reply({ content: statusText(), ephemeral: true });
});

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

function shutdown() {
  manuallyStopped = true;
  disconnectMinecraft();
  discord.destroy();
  process.exit(0);
}

discord.login(process.env.DISCORD_TOKEN).catch((error) => {
  console.error("Autentificarea Discord a eșuat:", error.message);
  process.exit(1);
});
