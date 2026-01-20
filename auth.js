const { Client, LocalAuth } = require('whatsapp-web.js');
const QRCode = require('qrcode');
const fs = require('fs');
const { exec } = require('child_process');

const client = new Client({
    authStrategy: new LocalAuth()
});

client.on('qr', async (qr) => {
    console.log('Generating QR code image...');
    const qrPath = 'D:/aiplay/whatsapp/qrcode.png';
    await QRCode.toFile(qrPath, qr, { width: 400 });
    console.log('QR code saved to:', qrPath);

    // Open the image
    exec(`start "" "${qrPath}"`);
    console.log('Scan the QR code with your WhatsApp app!');
});

client.on('ready', async () => {
    console.log('WhatsApp client is ready!');

    // Clean up QR image
    if (fs.existsSync('D:/aiplay/whatsapp/qrcode.png')) {
        fs.unlinkSync('D:/aiplay/whatsapp/qrcode.png');
    }

    // Send test message
    await new Promise(r => setTimeout(r, 2000));
    const numberId = await client.getNumberId('27638460836');
    if (numberId) {
        await client.sendMessage(numberId._serialized, 'Fresh connection test!', { sendSeen: false });
        console.log('Test message sent!');
    }

    await client.destroy();
    console.log('Done!');
    process.exit(0);
});

client.on('authenticated', () => {
    console.log('Authentication successful!');
});

console.log('Starting authentication...');
client.initialize();
