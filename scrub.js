const fs = require('fs');

const keyRegex = /sk-proj-[\w-]+/g;

// Replace in server.js
let serverContent = fs.readFileSync('server.js', 'utf8');
serverContent = serverContent.replace(/"sk-proj-[\w-]+"/g, 'process.env.OPENAI_API_KEY');
fs.writeFileSync('server.js', serverContent);

// Replace in JSON files
const jsonFiles = fs.readdirSync('.').filter(f => f.endsWith('.json'));
for (const file of jsonFiles) {
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(keyRegex, 'YOUR_API_KEY_HERE');
    fs.writeFileSync(file, content);
}
console.log("Scrubbed secrets successfully without glob.");
