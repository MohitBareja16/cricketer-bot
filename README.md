# WhatsApp Bot

A feature-rich WhatsApp bot with multiple commands and games.

## 🚀 Features

### Basic Commands
- `!ping` - Test if bot is working
- `!menu` - Show interactive menu
- `!help` - Show help message

### PDF Conversion
- `!convert` + image - Convert single image to PDF
- `!convertmulti` + image - Add image to buffer for multiple conversion
- `!createpdf` - Create PDF from buffered images
- `!clearimages` - Clear image buffer

### Games
- `!cricketer` - Start cricket player guessing game

## 📁 Project Structure

```
Whatsapp Bot/
├── index.js              # Main bot file
├── commands/             # Command modules
│   ├── ping.js          # Ping command
│   ├── menu.js          # Menu command
│   ├── pdf.js           # PDF conversion commands
│   └── game.js          # Cricket game commands
├── cricketers/          # Cricket player images (create this folder)
│   ├── virat.jpg
│   ├── sachin.jpg
│   └── ...
└── package.json
```

## 🛠️ Installation

1. Install dependencies:
```bash
npm install
```

2. Create `cricketers` folder and add cricket player images:
```bash
mkdir cricketers
# Add cricket player images (virat.jpg, sachin.jpg, etc.)
```

3. Run the bot:
```bash
node index.js
```

## 📋 Commands Usage

### PDF Conversion Examples

**Single Image:**
```
You: !convert + [send image]
Bot: [sends PDF]
```

**Multiple Images:**
```
You: !convertmulti + [send image 1]
Bot: 📸 Image 1 added! Send more images or type !createpdf to generate PDF.

You: !convertmulti + [send image 2]
Bot: 📸 Image 2 added! Send more images or type !createpdf to generate PDF.

You: !createpdf
Bot: [sends PDF with 2 pages]
```

### Cricket Game
```
You: !cricketer
Bot: [sends cricket player image] Guess this cricketer! You have 10 seconds...

You: Virat Kohli
Bot: ✅ Correct! Virat Kohli (3.2s) 🔥 Streak: 2 in a row!
```

## 🔧 Code Structure Benefits

- **Modular**: Each command is in its own file
- **Maintainable**: Easy to add new commands
- **Clean**: Separated concerns and logic
- **Scalable**: Easy to extend functionality

## 📝 Adding New Commands

1. Create a new file in `commands/` folder
2. Export your command function
3. Add the command to the router in `index.js`

Example:
```javascript
// commands/example.js
async function execute(msg) {
  await msg.reply('Hello from new command!');
}

module.exports = { execute };
```

Then add to `index.js`:
```javascript
const exampleCommand = require('./commands/example');

// In routeCommands function:
else if (command === '!example') {
  await exampleCommand.execute(msg);
}
```
