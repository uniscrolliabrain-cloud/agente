// No external network or user profile: real browser against a synthetic document.
import { chromium } from "playwright";
const browser=await chromium.launch({headless:true,executablePath:process.env.CODE_CHROMIUM_PATH||"/usr/bin/chromium"});
try{
 const page=await browser.newPage();
 await page.route("**/*",route=>route.abort());
 await page.setContent("<title>CODE browser smoke</title><button>Verify</button><output></output><script>document.querySelector('button').onclick=()=>document.querySelector('output').textContent='OK'</script>");
 await page.getByRole("button",{name:"Verify"}).click();
 if(await page.locator("output").textContent()!=="OK")throw Error("BROWSER_SMOKE_FAILED");
 const png=await page.screenshot();
 if(png.length<100)throw Error("BROWSER_SCREENSHOT_FAILED");
 console.log(JSON.stringify({browser:"chromium",interaction:true,screenshotBytes:png.length}));
}finally{await browser.close();}
