const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const QRCode = require('qrcode');
const { WhatsAppService } = require('./whatsapp-service');

const app = express();
const PORT = 3001;

// Configure multer for file uploads
const upload = multer({
    dest: 'uploads/',
    limits: { fileSize: 16 * 1024 * 1024 } // 16MB limit
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let whatsapp = null;
let clientStatus = 'disconnected';
let qrCodeDataUrl = null;

async function initWhatsApp() {
    if (whatsapp) return;

    whatsapp = new WhatsAppService({
        showQR: true,
        onQR: async (qr) => {
            qrCodeDataUrl = await QRCode.toDataURL(qr);
            clientStatus = 'awaiting_scan';
            console.log('QR Code generated - scan with WhatsApp');
        },
        onReady: () => {
            clientStatus = 'ready';
            qrCodeDataUrl = null;
            console.log('WhatsApp client is ready!');
        }
    });

    clientStatus = 'initializing';
    await whatsapp.initialize();
}

// Get status and QR code
app.get('/api/status', (req, res) => {
    res.json({ status: clientStatus, qrCode: qrCodeDataUrl });
});

// Initialize WhatsApp client
app.post('/api/init', async (req, res) => {
    try {
        await initWhatsApp();
        res.json({ success: true, status: clientStatus });
    } catch (error) {
        res.json({ success: false, error: error.message });
    }
});

// Send message with optional photo
app.post('/api/send', upload.single('photo'), async (req, res) => {
    const { phoneNumber, message } = req.body;

    if (!phoneNumber) {
        return res.json({ success: false, error: 'Phone number is required' });
    }

    if (!message && !req.file) {
        return res.json({ success: false, error: 'Message or photo is required' });
    }

    if (!whatsapp || clientStatus !== 'ready') {
        return res.json({ success: false, error: 'WhatsApp client not ready. Please initialize and scan QR code first.' });
    }

    try {
        let result;
        if (req.file) {
            // Send message with photo - pass mimetype and original filename
            result = await whatsapp.sendMedia(
                phoneNumber,
                req.file.path,
                message || '',
                req.file.mimetype,
                req.file.originalname
            );
            // Clean up uploaded file
            fs.unlinkSync(req.file.path);
        } else {
            // Send text-only message
            result = await whatsapp.sendMessage(phoneNumber, message);
        }
        res.json(result);
    } catch (error) {
        // Clean up file on error
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.json({ success: false, error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log('Open this URL in your browser to use the WhatsApp sender');
});
