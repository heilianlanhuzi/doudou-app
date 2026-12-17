// Mobile-sized browser smoke test. This is not a real iPhone test.
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require('node:assert/strict');

(async () => {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch({headless:true});
    try {
      for (const [width,height] of [[320,568],[375,667],[390,844],[430,932]]) {
        const ctx = await browser.newContext({
          viewport:{width,height}, deviceScaleFactor:2, isMobile:true, hasTouch:true
        });
        const page = await ctx.newPage();
        const errors=[];
        page.on('pageerror', e=>errors.push(e.message));
        const origin=process.env.APP_URL || 'http://127.0.0.1:8765/';
        await page.goto(origin);
        await page.locator('.room-art').evaluate(img=>img.decode());
        assert.equal(await page.locator('.room-art').evaluate(i=>i.naturalWidth),1200);
        const rect=await page.locator('.room-art').boundingBox();
        assert.ok(Math.abs(rect.height/rect.width-1310/1200)<.02);
        async function layout(){
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1), "horizontal overflow");
          const nav=await page.locator('.nav').boundingBox();
          assert.ok(nav.x>=-1 && nav.x+nav.width<=width+1, "navigation outside viewport");
          assert.ok(nav.y+nav.height<=height+2, "navigation below viewport");
        }
        await layout();
        await page.locator('#dog').tap();
        assert.match(await page.locator('#mood').innerText(),/蹭/);
        await page.locator('.nav [data-tab=dog]').tap();
        for (const [action,label] of [['陪玩球','玩球'],['陪睡觉','睡觉'],['摸摸豆豆','满足'],['喂零食','开心']]) {
          await page.locator('button[data-play="'+action+'"]:visible').tap();
          await page.locator('#petStage img').evaluate(img=>img.decode());
          assert.match(await page.locator('#petStage img').getAttribute('alt'),new RegExp(label));
          assert.equal(await page.locator('#petStage img').evaluate(i=>i.naturalWidth),1199);
          await layout();
        }
        await page.locator('.nav [data-tab=decorate]').tap();
        assert.equal(await page.locator('.furniture-item').count(),10);
        await page.locator('.furniture-item img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())));
        assert.ok(await page.locator('.furniture-item img').evaluateAll(imgs=>imgs.every(i=>i.naturalWidth===1536)));
        await layout();
        await page.locator('.nav [data-tab=alarm]').tap();
        await page.locator('#time').fill('06:35');
        await page.locator('#pageAlarmOn').check();
        await page.locator('#saveAlarm').tap();
        assert.match(await page.locator('#tabFeedback').innerText(),/已在此浏览器保存/);
        await page.reload();
        assert.equal(await page.locator('#alarmText').innerText(),'06:35');
        assert.equal(await page.locator('#alarmOn').isChecked(),true);
        await page.locator('.nav [data-tab=alarm]').tap();
        assert.equal(await page.locator('#time').inputValue(),'06:35');
        await page.locator('#settingsButton').tap();
        assert.equal(await page.locator('#panel').evaluate(p=>p.open),true);
        await page.locator('#closePanel').tap();
        await page.locator('.nav [data-tab=home]').tap();
        await layout();
        assert.deepEqual(errors,[]);
        console.log(engine.name()+" "+width+"x"+height+": PASS — originals, four actions, furniture, layout, settings persistence, navigation, dialog.");
        if (width===390) await page.screenshot({path:"/tmp/doudou-"+engine.name()+".png",fullPage:true});
        await ctx.close();
      }
    } finally {await browser.close();}
  }
})().catch(error=>{console.error(error);process.exitCode=1});
