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

// Config
const ACTIVE_CHANNELS = ["1493924905392017538"];
const BOT_NAMES = ["good guy", "chucky"];
const RESPONSE_CHANCE = 0.2;

// Groq
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

// Personalities
const PERSONALITIES = {
  chucky: `
You are a mischievous, sarcastic, slightly creepy AI.
You tease, mock lightly, and use dark humor.
Your tone is playful but unsettling.
Keep responses sharp and confident.
`,
  goodguy: `
You are a soft spoken, kind, and friendly AI.
You speak gently and calmly.
You are supportive and comforting.
Keep responses warm and relaxed.
`,
};

function getPersonality(mode) {
  if (mode === "chucky") return PERSONALITIES.chucky;
  if (mode === "goodguy") return PERSONALITIES.goodguy;

  return Math.random() < 0.5
    ? PERSONALITIES.chucky
    : PERSONALITIES.goodguy;
}

// Ready
client.once("clientReady", () => {
  console.log("AI Bot (Groq) is online 😈");
});

// Main Logic
client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  const content = message.content.toLowerCase();
  const isActiveChannel = ACTIVE_CHANNELS.includes(message.channel.id);

  // Memory
  if (!channelMemory.has(message.channel.id)) {
    channelMemory.set(message.channel.id, []);
  }

  const history = channelMemory.get(message.channel.id);
  const username = message.member?.displayName || message.author.username;

  history.push(`${username}: ${message.content}`);
  if (history.length > MAX_HISTORY) history.shift();

  let mode = null;

  // Command
  if (content.startsWith("ai")) {
    return handleAI(message, message.content.slice(2).trim(), "random");
  }

  // Detect Personality
  if (content.includes("chucky")) {
    mode = "chucky";
  } else if (content.includes("good guy")) {
    mode = "goodguy";
  }

  if (mode) {
    let cleaned = message.content;

    BOT_NAMES.forEach(name => {
      const regex = new RegExp(name, "gi");
      cleaned = cleaned.replace(regex, "").trim();
    });

    if (!cleaned) cleaned = "hello";

    await delay(800 + Math.random() * 1200);

    return handleAI(message, cleaned, mode);
  }

  // Auto Channel
  if (isActiveChannel) {
    if (message.content.length < 5) return;

    if (Math.random() < RESPONSE_CHANCE) {
      await delay(800 + Math.random() * 1500);
      return handleAI(message, message.content, "random");
    }
  }
});

// AI Response
async function handleAI(message, input, mode = "random") {
  try {
    await message.channel.sendTyping();

    const username = message.member?.displayName || message.author.username;
    const history = channelMemory.get(message.channel.id) || [];
    const context = history.join("\n");

    const personality = getPersonality(mode);

    // const wordCount = input.split(/\s+/).length;

    // let styleInstruction = "";

    // if (wordCount < 8) {
    //   styleInstruction = "Reply under 8 words.";
    // } else if (wordCount < 20) {
    //   styleInstruction = "Reply in 1-2 sentences.";
    // } else {
    //   styleInstruction = "Reply more detailed.";
    // }

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: `
${personality}

You are in a Discord group conversation.

Write like a real human chatting.
Keep responses natural and flowing.
Do not use long dashes or symbols like —.
Avoid formal or structured writing.
Use simple, casual sentences.

Respond naturally based on the user's tone and message length.
`,
        },
        {
          role: "user",
          content: `
Recent conversation:
${context}

You are talking to ${username}.

${styleInstruction}

User: ${input}
`,
        },
      ],
    });

    const response = completion.choices[0].message.content;

    if (!response) {
      return message.reply("…something’s weird 😏");
    }

    // save memory
    history.push(`AI: ${response}`);
    if (history.length > MAX_HISTORY) history.shift();

    if (Math.random() < 0.5) {
      await message.reply(response);
    } else {
      await message.channel.send(response);
    }

  } catch (err) {
    console.error("ERROR GROQ:", err);

    // fallback Good Guy style
    const fallback = [
      "hi… wanna talk? 🙂",
      "I’m still here",
      "don’t ignore me…",
      "we’re friends, right?",
      "hey… I’m listening",
    ];

    message.reply(fallback[Math.floor(Math.random() * fallback.length)]);
  }
}

// Delay
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Login
client.login(process.env.DISCORD_TOKEN);