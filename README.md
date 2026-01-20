# WhatsApp Service

A reusable WhatsApp messaging automation service built on Node.js. Provides a simplified API wrapper around [whatsapp-web.js](https://github.com/pedroslopez/whatsapp-web.js) to send WhatsApp messages programmatically.

## Features

- Send text messages to any WhatsApp number
- **Send photos/images with optional captions**
- Automatic phone number validation (checks if registered on WhatsApp)
- QR code-based authentication with session persistence
- Two usage patterns: simple one-liner API or full class-based control
- Automatic session restoration between restarts
- **Web-based UI for easy message sending**

## Requirements

- Node.js v18.0.0 or higher
- Chrome/Chromium (auto-downloaded by Puppeteer)

## Installation

```bash
npm install
```

## Quick Start

### First-Time Setup

1. Run the application
2. A QR code will be displayed in the terminal
3. Open WhatsApp on your phone and scan the QR code
4. Session is saved to `.wwebjs_auth/` for future use

### Simple Usage (One-liner)

```javascript
const { sendWhatsAppMessage, destroyWhatsAppService } = require('./whatsapp-service');

async function send() {
    const result = await sendWhatsAppMessage('1234567890', 'Hello from WhatsApp Service!');
    console.log('Message sent:', result);
    await destroyWhatsAppService();
}

send();
```

### Advanced Usage (Class-based)

```javascript
const { WhatsAppService } = require('./whatsapp-service');

async function send() {
    const whatsapp = new WhatsAppService({
        showQR: true,
        onReady: () => console.log('Ready!')
    });

    await whatsapp.initialize();

    // Send multiple messages
    await whatsapp.sendMessage('1234567890', 'First message');
    await whatsapp.sendMessage('1234567890', 'Second message');

    // Send a photo with caption
    await whatsapp.sendMedia('1234567890', '/path/to/image.jpg', 'Check out this photo!', 'image/jpeg', 'photo.jpg');

    await whatsapp.destroy();
}

send();
```

### Web UI

Start the web server:

```bash
node server.js
```

Then open http://localhost:3001 in your browser. The web interface allows you to:
- Connect to WhatsApp by scanning a QR code
- Send text messages
- Send photos with optional captions

## Project Structure

```
whatsapp/
├── whatsapp-service.js   # Core service implementation
├── server.js             # Express web server with API
├── public/
│   └── index.html        # Web UI frontend
├── index.js              # Usage examples
├── auth.js               # Standalone authentication script
├── package.json          # Project configuration
├── uploads/              # Temporary file uploads (auto-generated)
└── .wwebjs_auth/         # Session storage (auto-generated)
```

## API Reference

### WhatsAppService Class

#### Constructor Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `sessionPath` | string | `.wwebjs_auth` | Path to store session data |
| `showQR` | boolean | `true` | Display QR code in terminal |
| `onReady` | function | `null` | Callback when client is ready |
| `onQR` | function | `null` | Callback when QR code is generated |

#### Methods

- `initialize()` - Initialize the WhatsApp client and wait for ready state
- `sendMessage(phoneNumber, message)` - Send a text message to a phone number
- `sendMedia(phoneNumber, filePath, caption, mimetype, filename)` - Send a photo/image with optional caption
- `destroy()` - Disconnect and cleanup the client

### Singleton Functions

- `sendWhatsAppMessage(phoneNumber, message)` - Send a message using a shared instance
- `destroyWhatsAppService()` - Cleanup the shared instance

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| whatsapp-web.js | latest | WhatsApp Web API client |
| express | ^4.x | Web server framework |
| multer | ^1.x | File upload handling |
| qrcode | ^1.5.4 | QR code generation |
| qrcode-terminal | ^0.12.0 | Terminal QR display |

## How It Works

1. Creates a Puppeteer-based WhatsApp Web client
2. Checks for existing session in `.wwebjs_auth/`
3. If no session exists, generates a QR code for authentication
4. Waits for the client to be ready
5. Validates phone numbers are registered on WhatsApp before sending
6. Sends text messages or media (photos) with proper MIME type handling
7. Returns delivery status with message ID

## Important Notes

- **Security**: The `.wwebjs_auth/` directory contains your WhatsApp session. Add it to `.gitignore` to protect your credentials.
- **Disclaimer**: WhatsApp does not officially support bots or unofficial clients. Use at your own risk - there's no guarantee against being blocked.

## Resources

- [whatsapp-web.js Documentation](https://wwebjs.dev/)
- [whatsapp-web.js GitHub](https://github.com/pedroslopez/whatsapp-web.js)

## License

ISC
