const puppeteer = require('puppeteer');

(async () => {
  try {
    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();
    
    page.on('console', msg => {
      if(msg.type() === 'error') console.error('BROWSER CONSOLE ERROR:', msg.text());
    });
    
    page.on('pageerror', err => {
      console.error('REACT UNCAUGHT ERROR:', err.toString());
    });
    
    console.log("Navigating to http://localhost:5173...");
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle2' });
    
    const bodyHTML = await page.evaluate(() => document.body.innerHTML);
    if(bodyHTML.includes('Error') || bodyHTML.includes('500') || bodyHTML.includes('stack')) {
       console.log("PAGE CONTAINS ERROR OVERLAY:", bodyHTML.substring(0, 500));
    } else {
       console.log("Page rendered successfully? First 200 chars:", await page.evaluate(() => document.body.innerText.substring(0, 200)));
    }
    
    await browser.close();
  } catch(e) {
    console.error("Puppeteer Script Failed:", e);
  }
})();
