// ============================================
//  MINKIRA MD - MAIN ENTRY
//  Main Owner / Creator: minkira
//  Website Pairing | Multi-User | Separate Session
// ============================================

const express = require('express');
const path = require('path');
const fs = require('fs-extra');
const cors = require('cors');
const config = require('./config');
const { startBotForUser, requestPairingCode } = require('./connection');

const app = express();

// ---------- MIDDLEWARE ----------
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Make sure sessions folder exists
fs.ensureDirSync(config.session.baseFolder);

// ---------- ACTIVE BOTS ----------
// Each user has his own socket
// { "2348101815796": sock, "23480xxxxxxx": sock }
// User 1 going offline does NOT affect User 2
const activeBots = {};
const pairingCodes = {}; // { number: { code, time } }

// ---------- HELPER: Clean Number ----------
function cleanNumber(number) {
  return String(number || '').replace(/[^0-9]/g, '');
}

// ---------- HELPER: Get or Create Bot ----------
async function getOrCreateBot(number) {
  number = cleanNumber(number);
  if (activeBots[number]) return activeBots[number];

  const sock = await startBotForUser(number);
  activeBots[number] = sock;

  // If bot disconnects, remove from memory but keep session files
  // So user can reconnect without losing session
  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
      console.log(`[MINKIRA] Disconnected: ${number} - ${lastDisconnect?.error?.message || 'closed'}`);
      // Keep session, just remove from active list
      // User can pair again and it will reconnect
      delete activeBots[number];
    }
    if (connection === 'open') {
      console.log(`[MINKIRA] Connected: ${number}`);
    }
  });

  return sock;
}

// ============================================
//  API ROUTES - FOR WEBSITE PAIRING
// ============================================

// ---------- 1. REQUEST PAIRING CODE ----------
// Website: User enters phone number -> gets real 8-digit code
app.post('/api/pair', async (req, res) => {
  try {
    let { number } = req.body;
    number = cleanNumber(number);

    if (!number || number.length < 10) {
      return res.json({ success: false, message: 'Enter a valid phone number with country code. Example: 2348101815796' });
    }

    const sock = await getOrCreateBot(number);

    // Generate real 8-digit WhatsApp pairing code
    const code = await requestPairingCode(sock, number);

    pairingCodes[number] = { code, time: Date.now() };

    console.log(`[PAIR] Code for ${number}: ${code}`);

    return res.json({
      success: true,
      number,
      code, // e.g 1234-5678 - user enters this in WhatsApp > Linked Devices
      message: 'Enter this code in WhatsApp > Linked Devices > Link with phone number'
    });

  } catch (e) {
    console.log('[PAIR ERROR]', e.message);
    return res.json({ success: false, message: e.message });
  }
});

// ---------- 2. CHECK PAIR STATUS ----------
app.get('/api/status/:number', async (req, res) => {
  const number = cleanNumber(req.params.number);
  const isOnline = !!activeBots[number];
  const sessionExists = await fs.pathExists(config.getSessionPath(number));

  return res.json({
    success: true,
    number,
    online: isOnline,
    paired: sessionExists,
    botName: config.botName,
    mainOwner: config.mainOwner.name
  });
});

// ---------- 3. GET ALL ONLINE USERS (Main Owner only) ----------
app.get('/api/online', async (req, res) => {
  return res.json({
    success: true,
    totalOnline: Object.keys(activeBots).length,
    users: Object.keys(activeBots),
    botName: config.botName
  });
});

// ---------- 4. LOGOUT / UNPAIR A USER ----------
app.post('/api/logout', async (req, res) => {
  try {
    let { number } = req.body;
    number = cleanNumber(number);
    const sock = activeBots[number];
    if (sock) {
      await sock.logout();
      delete activeBots[number];
    }
    // Delete session folder for that user only
    await fs.remove(config.getSessionPath(number));
    return res.json({ success: true, message: `Logged out ${number}` });
  } catch (e) {
    return res.json({ success: false, message: e.message });
  }
});

// ---------- 5. NEWSLETTERS ----------
app.get('/api/newsletters', (req, res) => {
  return res.json({
    success: true,
    newsletters: config.newsletters.list
  });
});

// ============================================
//  WEBSITE ROUTES
// ============================================
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found - MINKIRA MD' });
});

// ============================================
//  START SERVER
// ============================================
const PORT = config.server.port;
app.listen(PORT, () => {
  console.log(`

   𖥂 MINKIRA MD - SERVER RUNNING
   Port: ${PORT}
   Website: http://localhost:${PORT}
   Main Owner: ${config.mainOwner.name} (${config.mainOwner.number})
   Pairing: Website 8-digit code - No QR in terminal
   Sessions: Separate per user

  `);
});

// Handle crash - don't kill all users if one fails
process.on('uncaughtException', (err) => {
  console.log('[MINKIRA ERROR]', err.message);
});

process.on('unhandledRejection', (err) => {
  console.log('[MINKIRA REJECTION]', err?.message || err);
});
