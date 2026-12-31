// Picks a Playwright whose Chromium is really on this machine and returns its `chromium`.
// A fresh `npm install` can bring a Playwright newer than the browser a machine ships with
// (cloud sessions, scheduled runs), and that copy then fails at launch with "Executable doesn't exist".
// Order: PLAYWRIGHT_PATH if set, the repo's own install, then copies that come with the machine.
const fs = require('fs'); const path = require('path');
const globalRoot = path.resolve(path.dirname(process.execPath), '..', 'lib', 'node_modules');
const places = [process.env.PLAYWRIGHT_PATH, 'playwright', path.join(globalRoot, 'playwright'),
  '/opt/node-tools/node_modules/playwright', '/opt/npm-tools/node_modules/playwright'].filter(Boolean);
let first = null, tried = [];
for (const p of places) {
  let chromium; try { ({ chromium } = require(p)); } catch (e) { tried.push(p + ': not installed'); continue; }
  first = first || chromium;
  let exe = ''; try { exe = chromium.executablePath(); } catch (e) { /* no browser registered for this copy */ }
  if (exe && fs.existsSync(exe)) { module.exports = { chromium }; return; }
  tried.push(p + ': no browser at ' + (exe || 'unknown path'));
}
if (!first) throw new Error('Playwright not found. Run `npm install`.\n  ' + tried.join('\n  '));
// No copy has its browser: hand back the first one, so its own error says how to install the browser.
console.error('pw.js: no Playwright with an installed Chromium was found:\n  ' + tried.join('\n  '));
module.exports = { chromium: first };
