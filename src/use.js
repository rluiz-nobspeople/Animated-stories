// node src/use.js content/<slug> <lang>
// Chooses what src/short.html plays: writes src/content.js (the script) and src/timing.js (the measured line lengths of that language).
const fs = require('fs'), path = require('path');
const [content, lang] = process.argv.slice(2);
if (!content || !lang) { console.error('usage: node src/use.js content/<slug> <lang>'); process.exit(1); }
const script = JSON.parse(fs.readFileSync(path.join(content, 'script.json'), 'utf8'));
const timing = path.join(content, 'timing_' + lang + '.js');
if (!fs.existsSync(timing)) { console.error('no ' + timing + ': generate the narration first (python3 src/voice.py ' + content + ' ' + lang + ' <voice>)'); process.exit(1); }
fs.writeFileSync(path.join(__dirname, 'content.js'), 'window.CONTENT=' + JSON.stringify(script) + ';');
fs.copyFileSync(timing, path.join(__dirname, 'timing.js'));
console.log('playing', script.slug, lang);
