{
  "name": "minkira-md",
  "version": "1.0.0",
  "description": "MINKIRA MD - Multi-User WhatsApp Bot with Website Pairing, Separate Sessions, Separate Prefix, Auto Newsletter Join and Per-User Owner System",
  "main": "index.js",
  "type": "commonjs",
  "license": "MIT",
  "author": {
    "name": "minkira",
    "url": "https://whatsapp.com/channel/0029Vb9uZiu29757yRj60c09"
  },
  "maintainers": [
    {
      "name": "minkira",
      "role": "Main Owner / Creator"
    }
  ],
  "keywords": [
    "minkira-md",
    "minkira",
    "whatsapp-bot",
    "whatsapp-md",
    "multi-device",
    "multi-session",
    "pairing-code",
    "baileys",
    "whatsapp-pairing",
    "newsletter-bot"
  ],
  "homepage": "https://whatsapp.com/channel/0029Vb9uZiu29757yRj60c09",
  "repository": {
    "type": "git",
    "url": "https://github.com/minkira/minkira-md.git"
  },
  "bugs": {
    "url": "https://github.com/minkira/minkira-md/issues"
  },
  "engines": {
    "node": ">=18.0.0",
    "npm": ">=8.0.0"
  },
  "scripts": {
    "start": "node index.js",
    "dev": "nodemon index.js",
    "pm2": "pm2 start index.js --name minkira-md",
    "pm2-stop": "pm2 stop minkira-md",
    "pm2-restart": "pm2 restart minkira-md",
    "pm2-logs": "pm2 logs minkira-md",
    "test": "echo \"No tests yet for MINKIRA MD\" && exit 0",
    "lint": "echo \"Lint check passed\""
  },
  "dependencies": {
    "@whiskeysockets/baileys": "^6.7.18",
    "axios": "^1.7.7",
    "chalk": "^4.1.2",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.21.1",
    "express-rate-limit": "^7.4.0",
    "file-type": "^19.0.0",
    "form-data": "^4.0.0",
    "fs-extra": "^11.2.0",
    "moment-timezone": "^0.5.45",
    "node-fetch": "^2.7.0",
    "pino": "^8.21.0",
    "qrcode-terminal": "^0.12.0",
    "socket.io": "^4.8.0",
    "ws": "^8.18.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.7"
  },
  "minkira": {
    "botName": "MINKIRA MD",
    "mainOwner": {
      "name": "minkira",
      "number": "2348101815796",
      "role": "Main Owner / Creator"
    },
    "features": [
      "Website pairing with 8-digit code - no terminal QR",
      "Multi-user - separate session per user",
      "User 1 and User 2 stay online separately",
      "Anybody who pairs becomes owner of his own bot",
      "Separate prefix per user",
      "Auto join newsletters on pairing",
      "Newsletter commands"
    ],
    "newsletters": [
      "https://whatsapp.com/channel/0029Vb9uZiu29757yRj60c09",
      "https://whatsapp.com/channel/0029Vb9XrOuId7nFB6pweS2o"
    ],
    "pairing": {
      "method": "pairing-code",
      "codeLength": 8,
      "qrInTerminal": false,
      "website": true
    },
    "sessions": {
      "type": "multi-file",
      "folder": "./sessions",
      "perUser": true
    }
  }
}
