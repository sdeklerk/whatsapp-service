const { WhatsAppService, sendWhatsAppMessage, destroyWhatsAppService } = require('./whatsapp-service');

// Example 1: Simple one-liner usage (exits after sending)
async function simpleExample() {
    const result = await sendWhatsAppMessage('27638460836', 'Hello from the simple API!');
    console.log('Message sent:', result);
    await destroyWhatsAppService();
}

// Example 2: Using the class for more control
async function classExample() {
    const whatsapp = new WhatsAppService({
        showQR: true,
        onReady: () => console.log('Ready callback triggered!')
    });

    await whatsapp.initialize();

    // Send multiple messages
    await whatsapp.sendMessage('27638460836', 'First message');
    await whatsapp.sendMessage('27638460836', 'Second message');

    // Keep the client running or destroy when done
    // await whatsapp.destroy();
}

// Run the simple example
simpleExample().catch(console.error);
