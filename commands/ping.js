async function execute(msg) {
  console.log('🏓 Processing ping command');
  await msg.reply('🏓 Pong!');
}

module.exports = { execute };
