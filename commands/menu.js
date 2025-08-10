const { Buttons } = require('whatsapp-web.js');

async function execute(msg) {
  console.log('📋 Processing menu command');
  try {
    const button = new Buttons('Choose an option', 
      [{ body: 'Option 1' }, { body: 'Option 2' }],
      'Main Menu',
      'Footer text'
    );
    await msg.reply(button);
  } catch (error) {
    console.log('❌ Error creating buttons:', error.message);
    // Fallback to text menu if buttons fail
    await msg.reply('📋 Menu Options:\n1. Option 1\n2. Option 2');
  }
}

module.exports = { execute };
