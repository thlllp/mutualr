const { chromium } = require("playwright");
const path = require("path");
const SHOTS = path.join(__dirname, ".smoke-screenshots");

(async () => {
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(String(err)));

  await page.goto("http://localhost:3000");
  await page.waitForSelector("text=Get started");
  await page.screenshot({ path: `${SHOTS}/01-landing.png` });

  // Sign up user A
  await page.click("text=Get started");
  await page.waitForSelector('input[type="email"]');
  await page.fill('label:has-text("Name") input', "Alice Neighbor");
  await page.fill('label:has-text("Email") input', "alice@example.com");
  await page.fill('label:has-text("Password") input', "password123");
  await page.fill('label:has-text("Zip code") input', "94110");
  await page.click('button[type="submit"]');
  await page.waitForURL("**/board");
  await page.screenshot({ path: `${SHOTS}/02-board-empty.png` });

  // Create a request post
  await page.click("text=New post");
  await page.waitForURL("**/board/new");
  await page.fill('label:has-text("Title") input', "Need help moving a couch Saturday");
  await page.selectOption('label:has-text("Category") select', "Moving & hauling");
  await page.fill('label:has-text("Details") textarea', "Moving a 3-seat couch from my apartment to a truck. Should take 20 min, any time Saturday works.");
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => /^\/board\/[^/]+$/.test(url.pathname) && url.pathname !== "/board/new");
  await page.screenshot({ path: `${SHOTS}/03-post-detail.png` });

  const postUrl = page.url();

  // Log out
  await page.click("text=Log out");
  await page.waitForURL("http://localhost:3000/");

  // Sign up user B nearby (94103, ~3mi from 94110)
  await page.click("text=Get started");
  await page.waitForSelector('input[type="email"]');
  await page.fill('label:has-text("Name") input', "Bob Neighbor");
  await page.fill('label:has-text("Email") input', "bob@example.com");
  await page.fill('label:has-text("Password") input', "password123");
  await page.fill('label:has-text("Zip code") input', "94103");
  await page.click('button[type="submit"]');
  await page.waitForURL("**/board");
  await page.screenshot({ path: `${SHOTS}/04-board-with-nearby-post.png` });

  // Bob visits Alice's post and comments
  await page.goto(postUrl);
  await page.waitForSelector("text=Need help moving a couch Saturday");
  await page.fill("textarea", "I can help Saturday morning, I'm two blocks away!");
  await page.click('button:has-text("Comment")');
  await page.waitForSelector("text=1 comment");
  await page.waitForSelector('li:has-text("I can help Saturday morning")');
  await page.screenshot({ path: `${SHOTS}/05-post-with-comment.png` });

  // Log back in as Alice to claim/complete her own post
  await page.click("text=Log out");
  await page.waitForURL("http://localhost:3000/");
  await page.click("text=Log in");
  await page.waitForURL("**/login");
  await page.fill('label:has-text("Email") input', "alice@example.com");
  await page.fill('label:has-text("Password") input', "password123");
  await page.click('button[type="submit"]');
  await page.waitForURL("**/board");

  await page.goto(postUrl);
  await page.waitForSelector('li:has-text("I can help Saturday morning")');
  await page.click('button:has-text("Claimed")');
  await page.waitForSelector('.bg-blue-100:has-text("Claimed")', { timeout: 5000 });
  await page.screenshot({ path: `${SHOTS}/06-post-claimed.png` });

  await page.click('button:has-text("Completed")');
  await page.waitForSelector('.line-through:has-text("Completed")', { timeout: 5000 });
  await page.screenshot({ path: `${SHOTS}/07-post-completed.png` });

  console.log("ERRORS:", JSON.stringify(errors));
  console.log("POST_URL:", postUrl);
  console.log("SMOKE TEST PASSED");

  await browser.close();
})().catch((err) => {
  console.error("SMOKE TEST FAILED:", err);
  process.exit(1);
});
