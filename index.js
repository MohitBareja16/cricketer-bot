const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { MessageMedia } = require('whatsapp-web.js');

// Import command modules
const pingCommand = require('./commands/ping');
const menuCommand = require('./commands/menu');
const pdfCommands = require('./commands/pdf');
const gameCommands = require('./commands/game');

// Initialize client
const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { 
    headless: true, 
    args: ['--no-sandbox', '--disable-setuid-sandbox'] 
  }
});

let multiImageBufferList = [];

// Generate QR for login
client.on('qr', qr => {
  qrcode.generate(qr, { small: true });
});

// Bot is ready
client.on('ready', () => {
  console.log('✅ Bot is ready!');
});

// Listen for incoming messages
client.on('message', async msg => {
  console.log(`📨 Received message: "${msg.body}" from: ${msg.from} (fromMe: ${msg.fromMe})`);
  
  // Ignore bot's own response messages
  if (msg.fromMe && (msg.body.includes('🏓 Pong!') || msg.body.includes('Choose an option'))) {
    console.log('🚫 Ignoring bot response message');
    return;
  }

  try {
    // Route commands to appropriate handlers
    await routeCommands(msg, client);
  } catch (error) {
    console.error('Error processing message:', error);
    msg.reply('❌ An error occurred. Please try again.');
  }

  if (msg.hasMedia) {
    const media = await msg.downloadMedia();
    if (media && media.mimetype.startsWith('image/')) {
      const imageBuffer = Buffer.from(media.data, 'base64');
      multiImageBufferList.push(imageBuffer);

      msg.reply(
        `✅ Added image ${multiImageBufferList.length} to queue. Send !convertmulti when done.`
      );
    }
  } else if (msg.body === '!convertmulti') {
    if (multiImageBufferList.length === 0) {
      msg.reply('⚠ No images queued. Please send some images first.');
      return;
    }

    const pdfBuffer = await pdfCommands.multipleImagesToPdf(multiImageBufferList);
    multiImageBufferList = []; // clear queue

    // Send PDF back
    const media = new MessageMedia('application/pdf', pdfBuffer.toString('base64'), 'combined.pdf');
    await client.sendMessage(msg.from, media);
  }
});

// Command router
async function routeCommands(msg, client) {
  const command = msg.body.toLowerCase().trim();
  
  // Basic commands
  if (command === '!ping') {
    await pingCommand.execute(msg);
  }
  else if (command === '!menu') {
    await menuCommand.execute(msg);
  }
  // PDF conversion commands
  else if (command === '!convert' && msg.hasMedia) {
    await pdfCommands.convertSingle(msg, client);
  }
  else if (command === '!convertmulti' && msg.hasMedia) {
    await pdfCommands.addToBuffer(msg, client);
  }
  else if (command === '!createpdf') {
    await pdfCommands.createMultiPdf(msg, client);
  }
  else if (command === '!clearimages') {
    await pdfCommands.clearBuffer(msg, client);
  }
  // Game commands
  else if (command === '!cricketer') {
    await gameCommands.startGame(msg, client);
  }
  else if (gameCommands.isGameActive(msg.from)) {
    await gameCommands.handleAnswer(msg, client);
  }
  // Help command
  else if (command === '!help') {
    await showHelp(msg);
  }
}

// Help command
async function showHelp(msg) {
  const helpText = `
🤖 *WhatsApp Bot Commands*

*Basic Commands:*
• \`!ping\` - Test if bot is working
• \`!menu\` - Show interactive menu
• \`!help\` - Show this help message

*PDF Conversion:*
• \`!convert\` + image - Convert single image to PDF
• \`!convertmulti\` + image - Add image to buffer
• \`!createpdf\` - Create PDF from buffered images
• \`!clearimages\` - Clear image buffer

*Games:*
• \`!cricketer\` - Start cricket player guessing game

*Usage Examples:*
• Send \`!convert\` with an image to convert it to PDF
• Send multiple images with \`!convertmulti\`, then \`!createpdf\`
• Type \`!cricketer\` to play the guessing game
  `;
  
  msg.reply(helpText);
}

// Start the bot
client.initialize();