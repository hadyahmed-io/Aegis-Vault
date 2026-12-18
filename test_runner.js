const crypto = require('crypto');
const { chromium } = require('playwright');
const http = require('http');

console.log('====================================================');
console.log('🧪 UNIVERSAL PASSWORD MANAGER - E2E & REAL DOM TESTS');
console.log('====================================================\n');

let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`✅ [PASS] ${testName}`);
    passed++;
  } else {
    console.error(`❌ [FAIL] ${testName}`);
    failed++;
  }
}

async function runTests() {
  // 1. AES-256-GCM Encryption & Decryption Test
  const salt = crypto.randomBytes(16);
  const key = crypto.pbkdf2Sync('TestVector_Master_01!', salt, 100000, 32, 'sha256');
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  let encrypted = cipher.update('TestVector_Payload_01!', 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const tag = cipher.getAuthTag();

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  assert(decrypted === 'TestVector_Payload_01!', 'AES-256-GCM encryption & decryption integrity');

  // 2. Real Playwright Test against Google-style Honeypot DOM & Multi-step Password Change
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    if (req.url === '/google-signin') {
      res.end(`
        <!DOCTYPE html>
        <html>
        <body>
          <!-- Hidden honeypot password input just like Google Sign-In -->
          <input type="password" aria-hidden="true" tabindex="-1" style="display:none" />
          <div id="step-email">
            <input id="identifierId" type="email" />
            <button id="identifierNext" onclick="
              document.getElementById('step-email').style.display='none';
              document.getElementById('step-pass').style.display='block';
            ">Next</button>
          </div>
          <div id="step-pass" style="display:none">
            <input name="Passwd" type="password" style="width:200px;height:35px;" />
            <button id="passwordNext" onclick="window.location.href='/google-change-pass'">Next</button>
          </div>
        </body>
        </html>
      `);
    } else if (req.url === '/google-change-pass') {
      res.end(`
        <!DOCTYPE html>
        <html>
        <body>
          <!-- Hidden trap input -->
          <input type="password" aria-hidden="true" tabindex="-1" style="width:0;height:0;opacity:0" />
          <input name="password" type="password" placeholder="New password" style="width:220px;height:36px;display:block;" />
          <input name="confirmation_password" type="password" placeholder="Confirm new password" style="width:220px;height:36px;display:block;" />
          <button type="submit" onclick="
            const p1 = document.querySelector('input[name=password]').value;
            const p2 = document.querySelector('input[name=confirmation_password]').value;
            if (p1 && p1 === p2) {
              document.body.innerHTML = '<h1 id=done>Password changed successfully</h1>';
            }
          ">Change password</button>
        </body>
        </html>
      `);
    }
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  await page.goto(`${baseUrl}/google-signin`);

  // Step 1: Fill visible email
  const emailLoc = page.locator('input#identifierId');
  await emailLoc.fill('user@example.com');
  await page.locator('#identifierNext').click();

  // Step 2: Filter visible password input (ignoring hidden honeypot!)
  const allPass = page.locator('input[type="password"]');
  const totalCount = await allPass.count();
  assert(totalCount === 2, 'Page contains both hidden honeypot and real password input');

  let visiblePassLoc = null;
  for (let i = 0; i < totalCount; i++) {
    const item = allPass.nth(i);
    if (await item.isVisible()) {
      const box = await item.boundingBox();
      if (box && box.width >= 10) {
        visiblePassLoc = item;
        break;
      }
    }
  }

  assert(visiblePassLoc !== null, 'Locator filter accurately skipped hidden honeypot and found visible password box');
  await visiblePassLoc.fill('TestVector_Current_01!');
  await page.locator('#passwordNext').click();
  await page.waitForURL(`${baseUrl}/google-change-pass`);

  // Step 3: Fill 2 visible new password inputs on change-pass page
  const changePassAll = page.locator('input[type="password"]');
  const visibleChangeInputs = [];
  for (let i = 0; i < (await changePassAll.count()); i++) {
    const item = changePassAll.nth(i);
    if (await item.isVisible()) {
      const box = await item.boundingBox();
      if (box && box.width >= 10) visibleChangeInputs.push(item);
    }
  }

  assert(visibleChangeInputs.length === 2, 'Found exact 2 visible new password fields on change screen');
  await visibleChangeInputs[0].fill('TestVector_Rotated_01!');
  await visibleChangeInputs[1].fill('TestVector_Rotated_01!');
  await page.locator('button:has-text("Change password")').click();

  const successHeading = await page.locator('#done').innerText();
  assert(successHeading === 'Password changed successfully', 'End-to-End Google-style password change completed');

  await browser.close();
  server.close();

  console.log('\n====================================================');
  console.log(`📊 TEST SUMMARY: ${passed} Passed | ${failed} Failed`);
  console.log('====================================================');
  if (failed > 0) process.exit(1);
}

runTests().catch(err => {
  console.error(err);
  process.exit(1);
});
