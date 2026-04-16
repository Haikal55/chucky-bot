# Chucky AI Discord Bot

A dual personality AI Discord bot powered by Groq.
Designed to create natural, engaging conversations with contextual awareness.

---

## Features

* Dual personality system

  * Chucky: sarcastic, playful, slightly unsettling
  * Good Guy: calm, friendly, supportive

* Context memory

  * Remembers recent messages per channel

* Adaptive responses

  * Short replies for simple input
  * Longer replies for detailed input

* Channel-based activity

  * Automatically responds in selected channels

* User awareness

  * Uses Discord usernames naturally

---

## Requirements

* Node.js v18 or higher
* Discord bot token
* Groq API key

---

## Installation

```bash
git clone https://github.com/Haikal55/chucky-bot.git
cd chucky-bot
npm install
```

---

## Environment Setup

Create a `.env` file:

```
DISCORD_TOKEN=discord_token
GROQ_API_KEY=groq_api_key
```

---

## Running the Bot

```bash
node index.js
```

---

## Configuration

Inside `index.js`:

```js
const ACTIVE_CHANNELS = ["CHANNEL_ID"];
const RESPONSE_CHANCE = 0.2;
```

---

## Usage

AI command:

```
ai hello
```

Chucky mode:

```
chucky where are you
```

Good Guy mode:

```
good guy how are you
```

Auto mode:

* Works automatically in configured channels
* Responds randomly for natural interaction

---

## Personality Behavior

* "chucky" → sarcastic personality
* "good guy" → friendly personality
* "ai" → random personality
* auto channel → random personality

---

## Memory System

* Stores last 10 messages per channel
* Maintains conversation context
* Automatically removes older messages

---

## Tech Stack

* Node.js
* Discord.js
* Groq API

---

## Notes

* Keep `.env` private
* Add `.env` to `.gitignore`
* Monitor API usage if needed

---

## Author

Haikal
