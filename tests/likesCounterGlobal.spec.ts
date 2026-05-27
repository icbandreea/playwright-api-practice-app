import {test, expect, request} from '@playwright/test';

test('Like counter increase', async({page}) => {
    await page.goto('https://conduit.bondaracademy.com/');
    await page.getByText('Global Feed').click();
    const firstLikeButton = page.locator('app-article-preview').first().locator('button');
    await expect(firstLikeButton).toContainText('0');

    await firstLikeButton.click();
    await expect(firstLikeButton).toContainText('1');
});

//RECAP: Global setup and teardown 
// when you need to crate a global setup/ teardown for the entire project you can use inside of the playwright.config.ts a globalSetup/ globalTeardown 
// for that you need to crate a ts file responsible for either setup/teardown 
// inside of this ts file you need to declare a javascript async function to perform certain operations that you need to execute as part of the setip/teardown
// it is very important at the end of the file after the function to export it : export default globalSetup