const { test, expect } = require('@playwright/test');
test('ABRMS website should open' , async({page})=>{
        await page.goto('http://127.0.0.1:5500/frontend/');
        await expect(page).toHaveURL('http://127.0.0.1:5500/frontend/');
})