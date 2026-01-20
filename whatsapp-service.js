const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');

class WhatsAppService {
    constructor(options = {}) {
        this.client = null;
        this.isReady = false;
        this.sessionPath = options.sessionPath || '.wwebjs_auth';
        this.showQR = options.showQR !== false;
        this.onReady = options.onReady || null;
        this.onQR = options.onQR || null;
    }

    async initialize() {
        return new Promise((resolve, reject) => {
            this.client = new Client({
                authStrategy: new LocalAuth({ dataPath: this.sessionPath }),
                puppeteer: {
                    headless: true,
                    args: ['--no-sandbox', '--disable-setuid-sandbox']
                },
                webVersionCache: {
                    type: 'remote',
                    remotePath: 'https://raw.githubusercontent.com/wppconnect-team/wa-version/main/html/2.2412.54.html',
                }
            });

            this.client.on('qr', (qr) => {
                if (this.showQR) {
                    console.log('Scan this QR code with your WhatsApp mobile app:');
                    qrcode.generate(qr, { small: true });
                }
                if (this.onQR) this.onQR(qr);
            });

            this.client.on('ready', async () => {
                console.log('WhatsApp client is ready!');
                // Wait for WhatsApp to fully initialize
                await new Promise(r => setTimeout(r, 2000));
                this.isReady = true;
                if (this.onReady) this.onReady();
                resolve();
            });

            this.client.on('authenticated', () => {
                console.log('WhatsApp authentication successful!');
            });

            this.client.on('auth_failure', (msg) => {
                reject(new Error(`Authentication failed: ${msg}`));
            });

            this.client.on('disconnected', (reason) => {
                console.log('WhatsApp client disconnected:', reason);
                this.isReady = false;
            });

            console.log('Initializing WhatsApp client...');
            this.client.initialize();
        });
    }

    async sendMessage(phoneNumber, message) {
        if (!this.isReady) {
            throw new Error('WhatsApp client is not ready. Call initialize() first.');
        }

        // Remove any non-numeric characters from phone number
        const cleanNumber = phoneNumber.replace(/\D/g, '');

        // Get the proper WhatsApp ID
        const numberId = await this.client.getNumberId(cleanNumber);

        if (!numberId) {
            throw new Error(`Number ${phoneNumber} is not registered on WhatsApp`);
        }

        // Send the message
        const response = await this.client.sendMessage(
            numberId._serialized,
            message,
            { sendSeen: false }
        );

        return {
            success: true,
            messageId: response.id._serialized,
            to: numberId._serialized
        };
    }

    async sendMedia(phoneNumber, filePath, caption = '', mimetype = null, filename = null) {
        if (!this.isReady) {
            throw new Error('WhatsApp client is not ready. Call initialize() first.');
        }

        // Remove any non-numeric characters from phone number
        const cleanNumber = phoneNumber.replace(/\D/g, '');

        // Get the proper WhatsApp ID
        const numberId = await this.client.getNumberId(cleanNumber);

        if (!numberId) {
            throw new Error(`Number ${phoneNumber} is not registered on WhatsApp`);
        }

        // Read file and create media with explicit mimetype
        const fileData = fs.readFileSync(filePath);
        const base64Data = fileData.toString('base64');

        // Use provided mimetype or try to detect from filename
        const mimeType = mimetype || 'image/jpeg';
        const fileName = filename || 'image.jpg';

        const media = new MessageMedia(mimeType, base64Data, fileName);

        // Send the media with optional caption
        const response = await this.client.sendMessage(
            numberId._serialized,
            media,
            { caption: caption }
        );

        return {
            success: true,
            messageId: response.id._serialized,
            to: numberId._serialized
        };
    }

    async destroy() {
        if (this.client) {
            await this.client.destroy();
            this.isReady = false;
            console.log('WhatsApp client destroyed');
        }
    }

    getClient() {
        return this.client;
    }
}

// Singleton instance for simple usage
let defaultInstance = null;

async function getWhatsAppService(options = {}) {
    if (!defaultInstance) {
        defaultInstance = new WhatsAppService(options);
        await defaultInstance.initialize();
    }
    return defaultInstance;
}

async function sendWhatsAppMessage(phoneNumber, message) {
    const service = await getWhatsAppService();
    return service.sendMessage(phoneNumber, message);
}

async function destroyWhatsAppService() {
    if (defaultInstance) {
        await defaultInstance.destroy();
        defaultInstance = null;
    }
}

module.exports = {
    WhatsAppService,
    getWhatsAppService,
    sendWhatsAppMessage,
    destroyWhatsAppService
};
