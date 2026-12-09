
const express = require("express");
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const pino = require("pino");

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("BABAN_MD Bot Server is Running! 🤖");
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("BABAN_MD Server running on port " + PORT);
});

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("session");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: ["BABAN_MD", "Chrome", "1.0.0"]
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "open") {
      console.log("BABAN_MD Connected!");
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;

      if (code !== DisconnectReason.loggedOut) {
        setTimeout(startBot, 5000);
      } else {
        console.log("Please Pair Again");
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];
    if (!msg?.message || msg.key.fromMe) return;

    const jid = msg.key.remoteJid;
    const text = msg.message.conversation ||
      msg.message.extendedTextMessage?.text || "";

    if (text === ".ping") {
      await sock.sendMessage(jid, {
        text: "Pong! ⚡ BABAN_MD is Online"
      });
    }

    if (text === ".alive") {
      await sock.sendMessage(jid, {
        text: "BABAN_MD Bot is Alive! 🤖"
      });
    }

    if (text === ".menu") {
      await sock.sendMessage(jid, {
        text: "BABAN_MD MENU\n.ping\n.alive\n.menu"
      });
    }
  });
}

startBot().catch(console.error);
