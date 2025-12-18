const { Client, GatewayIntentBits } = require("discord.js");
const { joinVoiceChannel, getVoiceConnection } = require("@discordjs/voice");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMembers,
  ],
});

// ID kênh log
const LOG_JOIN = "1451122857600876715";
const LOG_LEAVE = "1451122934977396736";
const LOG_SOUND = "1451123106969157642";

function followVoice(channel) {
  if (!channel) return;

  const conn = getVoiceConnection(channel.guild.id);
  if (conn && conn.joinConfig.channelId !== channel.id) {
    conn.destroy();
  }

  joinVoiceChannel({
    channelId: channel.id,
    guildId: channel.guild.id,
    adapterCreator: channel.guild.voiceAdapterCreator,
    selfDeaf: true,
  });
}

async function sendLog(id, msg) {
  const ch = await client.channels.fetch(id).catch(() => null);
  if (ch) ch.send(msg).catch(() => {});
}

client.on("ready", () => {
  console.log(`🤖 Bot online: ${client.user.tag}`);
});

client.on("voiceStateUpdate", async (oldState, newState) => {
  const member = newState.member || oldState.member;
  if (!member || member.user.bot) return;

  if (!oldState.channelId && newState.channelId) {
    sendLog(
      LOG_JOIN,
      `🔊 **${member.user.username}** vào voice **${newState.channel.name}**`,
    );
    followVoice(newState.channel);
  }

  if (oldState.channelId && !newState.channelId) {
    sendLog(
      LOG_LEAVE,
      `👋 **${member.user.username}** rời voice **${oldState.channel.name}**`,
    );
  }

  if (
    oldState.channelId &&
    newState.channelId &&
    oldState.channelId !== newState.channelId
  ) {
    sendLog(
      LOG_JOIN,
      `🔁 **${member.user.username}** chuyển **${oldState.channel.name} → ${newState.channel.name}**`,
    );
    followVoice(newState.channel);
  }
});

client.login(process.env.TOKEN);
