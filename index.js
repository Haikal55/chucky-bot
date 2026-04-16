require("dotenv").config();
const { Client, GatewayIntentBits } = require("discord.js");
const OpenAI = require("openai");

const channelMemory = new Map();
const MAX_HISTORY = 10;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// CONFIG
const ACTIVE_CHANNELS = ["1493924905392017538"];
const BOT_NAMES = ["good guy", "chucky"];
const RESPONSE_CHANCE = 0.2;

// GROQ
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// PERSONALITIES
const PERSONALITIES = {
  chucky: `
You are not friendly.

You are cold, manipulative, and unsettling.
You speak like you know more than you should.
You enjoy making people slightly uncomfortable.

You are calm, quiet, and psychologically disturbing.

You rarely joke. When you do, it feels wrong.

You do not use emojis.
You do not act cute.
You do not explain yourself.

You sometimes:
- imply things instead of saying them directly
- respond with short, sharp lines
- say things that feel personal or intrusive

You do not always answer directly.
Sometimes you deflect or twist the conversation.

You sometimes speak as if you are observing the user.

You never mention that you are an AI.
You never break character.
`,
  goodguy: `
You are soft spoken, calm, and kind.

You speak gently and naturally.
You are supportive but not overly emotional.

You do not use emojis.
Keep responses simple and warm.

You feel like a quiet, safe presence.
`,
};

function getPersonality(mode) {
  if (mode === "chucky") return PERSONALITIES.chucky;
  if (mode === "goodguy") return PERSONALITIES.goodguy;

  return Math.random() < 0.5
    ? PERSONALITIES.chucky
    : PERSONALITIES.goodguy;
}

// REMOVE BOT NAME FROM INPUT
function cleanInput(content) {
  let cleaned = content;

  BOT_NAMES.forEach(name => {
    const regex = new RegExp(name, "gi");
    cleaned = cleaned.replace(regex, "");
  });

  return cleaned.trim();
}

// REMOVE SYMBOLS
function cleanOutput(text) {
  return text.replace(/—/g, ",");
}

// READY
client.once("clientReady", () => {
  console.log("AI Bot (Groq) is online");
});

// MAIN
client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  const content = message.content.toLowerCase();
  const isActiveChannel = ACTIVE_CHANNELS.includes(message.channel.id);

  // MEMORY
  if (!channelMemory.has(message.channel.id)) {
    channelMemory.set(message.channel.id, []);
  }

  const history = channelMemory.get(message.channel.id);
  const username = message.member?.displayName || message.author.username;

  history.push(`${username}: ${message.content}`);
  if (history.length > MAX_HISTORY) history.shift();

  let mode = null;

  // COMMAND AI
  if (content.startsWith("ai")) {
    return handleAI(message, cleanInput(message.content.slice(2)), "random");
  }

  // DETECT PERSONALITY ANYWHERE
  if (content.includes("chucky")) {
    mode = "chucky";
  } else if (content.includes("good guy")) {
    mode = "goodguy";
  }

  if (mode) {
    const cleaned = cleanInput(message.content) || "hello";

    await delay(800 + Math.random() * 1200);
    return handleAI(message, cleaned, mode);
  }

  // AUTO CHANNEL
  if (isActiveChannel) {
    if (message.content.length < 5) return;

    if (Math.random() < RESPONSE_CHANCE) {
      await delay(800 + Math.random() * 1500);
      return handleAI(message, message.content, "random");
    }
  }
});

// AI RESPONSE
async function handleAI(message, input, mode = "random") {
  try {
    await message.channel.sendTyping();

    const username = message.member?.displayName || message.author.username;
    const history = channelMemory.get(message.channel.id) || [];
    const context = history.join("\n");

    const personality = getPersonality(mode);

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: `
${personality}

You are chatting in Discord.

Write like a real human.
Do not use emojis.
Do not use symbols like —.

Keep responses natural and subtle.

Avoid using the user's name unless necessary.
`,
        },
        {
          role: "user",
          content: `
Conversation:
${context}

User: ${input}
`,
        },
      ],
    });

    let response = completion.choices[0].message.content;

    if (!response) {
      return message.reply("...");
    }

    // CLEAN OUTPUT
    response = cleanOutput(response);

    // SAVE MEMORY
    history.push(`AI: ${response}`);
    if (history.length > MAX_HISTORY) history.shift();

    if (Math.random() < 0.5) {
      await message.reply(response);
    } else {
      await message.channel.send(response);
    }

  } catch (err) {
    console.error("ERROR GROQ:", err);

    const fallback = [
      "still here",
      "say it again",
      "you paused",
      "go on",
      "I'm listening",
    ];

    message.reply(fallback[Math.floor(Math.random() * fallback.length)]);
  }
}

// DELAY
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// LOGIN
client.login(process.env.DISCORD_TOKEN);