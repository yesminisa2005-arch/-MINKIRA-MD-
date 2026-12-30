// ============================================
//  MINKIRA MD - CONNECTION
//  Handles: Pairing Code, Session, Reconnect
//  Each user = separate session, separate socket
// ============================================

const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs-extra');
const path = require('path');
const config = require('./config');
const { loadCommands } = require('./lib/commandsloader');
const { getUserPrefix, saveUserData, autoJoinNewsletters } = require('./lib/function');

// Keep track of sockets per user
const sockets = {};

// ---------- START BOT FOR ONE USER ----------
async function startBotForUser(phoneNumber) {
  const clean = String(phoneNumber).replace(/[^0-9]/g, '');
  const sessionPath = config.getSessionPath(clean);

  // Make sure session folder exists
  await fs.ensureDirSync(sessionPath);

  // Load saved session for THIS user only
  const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false, // No QR - pairing code only
    browser: ["Ubuntu", "Chrome", "20.0.04"],
    syncFullHistory: false,
    markOnlineOnConnect: true,
    connectTimeoutMs: 60000,
    keepAliveIntervalMs: 30000,
    // Each user reconnects alone, not affecting others
  });

  sockets[clean] = sock;

  // Save creds when they change
  sock.ev.on('creds.update', saveCreds);

  // Load commands for this user
  // Commands will check owner = this paired user
  loadCommands(sock, clean);

  // ---------- CONNECTION UPDATE ----------
  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === 'open') {
      console.log(`[MINKIRA] ✅ Connected: ${clean}`);

      // Save user data - this user is now owner of his own bot
      await saveUserData(clean, {
        number: clean,
        isOwner: true,
        pairedAt: new Date().toISOString(),
        botName: config.botName,
        prefix: await getUserPrefix(clean)
      });

      // Auto join newsletters after pairing
      if (config.newsletters.autoJoinOnPair) {
        try {
          await autoJoinNewsletters(sock, clean);
          console.log(`[MINKIRA] Newsletter joined for: ${clean}`);
        } catch (e) {
          console.log(`[NEWSLETTER] Could not auto-join for ${clean}: ${e.message}`);
        }
      }
    }

    if (connection === 'close') {
      const reason = lastDisconnect?.error?.output?.statusCode;
      const shouldReconnect = reason !== DisconnectReason.loggedOut;

      console.log(`[MINKIRA] ❌ Disconnected: ${clean} | Reason: ${reason} | Reconnect: ${shouldReconnect}`);

      delete sockets[clean];

      // Auto reconnect ONLY this user, not others
      if (shouldReconnect) {
        setTimeout(() => {
          console.log(`[MINKIRA] Reconnecting: ${clean}`);
          startBotForUser(clean).catch(e => console.log(e.message));
        }, 5000);
      } else {
        // Logged out - user must pair again from website
        console.log(`[MINKIRA] User logged out, needs re-pair: ${clean}`);
      }
    }
  });

  return sock;
}

// ---------- REQUEST 8-DIGIT PAIRING CODE ----------
// This is the real code WhatsApp shows
// User: WhatsApp > Linked Devices > Link with phone number > Enter code
async function requestPairingCode(sock, phoneNumber) {
  const clean = String(phoneNumber).replace(/[^0-9]/g, '');

  // If already connected, no need for code
  if (sock.user) {
    throw new Error('Already connected. No code needed.');
  }

  // Baileys generates real 8-digit code
  const code = await sock.requestPairingCode(clean);
  // Code comes like "12345678" or "1234-5678"
  return code;
}

// ---------- GET SOCKET FOR USER ----------
function getSocketForUser(number) {
  const clean = String(number).replace(/[^0-9]/g, '');
  return sockets[clean];
}

// ---------- GET ALL SOCKETS ----------
function getAllSockets() {
  return sockets;
}

// ---------- DISCONNECT ONE USER ONLY ----------
async function disconnectUser(number) {
  const clean = String(number).replace(/[^0-9]/g, '');
  const sock = sockets[clean];
  if (sock) {
    await sock.logout().catch(() => {});
    delete sockets[clean];
  }
  return true;
}

module.exports = {
  startBotForUser,
  requestPairingCode,
  getSocketForUser,
  getAllSockets,
  disconnectUser
};
