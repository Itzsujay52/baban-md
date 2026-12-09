
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason
} = require("@whiskeysockets/baileys");

const pino = require("pino");

async function startBot() {
  const { state, saveCreds } =
    await useMultiFileAuthState("session");

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    browser: ["BABAN_MD", "Chrome", "1.0.0"]
  });

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === "open") {
      console.log("BABAN_MD Connected Successfully!");
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode;

      if (code !== DisconnectReason.loggedOut) {
        startBot();
      } else {
        console.log("Please Pair Again");
      }
    }
  });

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const msg = messages[0];

    if (!msg.message || msg.key.fromMe) return;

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
        text: `╭───〔 BABAN_MD 〕───
│ .ping
│ .alive
│ .menu
╰──────────────────`
      });
    }
  });
}

startBot();
