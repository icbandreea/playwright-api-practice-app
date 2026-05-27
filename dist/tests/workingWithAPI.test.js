"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
const tags_json_1 = __importDefault(require("../test-data/tags.json"));
// create a new mock configuration . we need to add it before going to the main page. This is a very important concept 
// when you want to create a mock, you need to configure it inside of the playwright framework before the browser makes a call to a certain API
//otherwise playwright will not know which API will be intercepted
test_1.test.beforeEach(async ({ page }) => {
    //this is how to configure it. first you put the URL, then a callback function where we will crate the object that we want to be used as the mock
    await page.route('*/**/api/tags', async (route) => {
        //   //then we need to fulfill this object as the desired response
        await route.fulfill({
            body: JSON.stringify(tags_json_1.default) //we need to stringify the object.
        });
    });
    await page.goto('https://conduit.bondaracademy.com/');
});
(0, test_1.test)('has title', async ({ page }) => {
    await page.waitForSelector('.tag-list');
    //with this we intercept the second api call of our application - returns list of artciles on the main page
    // basically we intercepted the response of the api call, modified it and fulfilled with the updated response
    // 1. intercept desired URL
    // 2. perform route.fetch() to complete the API call and get the response and update it
    // 3. fulfill the response as the desired result in the browser
    await page.route('*/**/api/articles*', async (route) => {
        const response = await route.fetch(); // complete te API call and give the result 
        const responseBody = await response.json();
        responseBody.articles[0].title = "This is a MOCK test title";
        responseBody.articles[0].description = "This is a MOCK test description";
        await route.fulfill({
            body: JSON.stringify(responseBody)
        });
    });
    await page.getByText('Global Feed').click();
    await (0, test_1.expect)(page.locator('.navbar-brand')).toHaveText('conduit');
    await (0, test_1.expect)(page.locator('app-article-list h1').first()).toContainText("This is a MOCK test title");
    await (0, test_1.expect)(page.locator('app-article-list p').first()).toContainText("This is a MOCK test description");
});
(0, test_1.test)('delete article', async ({ page, request }) => {
    const articleResponse = await request.post('https://conduit-api.bondaracademy.com/api/articles/', {
        data: {
            "article": { "title": "test title", "description": "test description", "body": "test body", "tagList": [] }
        }
    });
    (0, test_1.expect)(articleResponse.status()).toEqual(201);
    await page.getByText('Global Feed').click();
    await page.getByText('test title').click();
    await page.getByRole('button', { name: "Delete Article" }).first().click();
    await page.getByText('Global Feed').click();
    await (0, test_1.expect)(page.locator('app-article-list h1').first()).not.toContainText("test title");
    //RECAP: when you want to perform API call in playwright, you need to use method request.{{method you want to use - in our case post}}
    //inside you need to provide the data object (request body), then process the response - you can read response with json method
    //then save a variable accessToken and perform a second request using headers wuth authorization token to successfully creating the article 
    //then perform the actual test 
});
(0, test_1.test)('create article', async ({ page, request }) => {
    await page.getByText('New Article').click();
    await page.getByRole('textbox', { name: "Article Title" }).fill('Playwright is awesome');
    await page.getByRole('textbox', { name: "What's this article about?" }).fill('About the Playwright');
    await page.getByRole('textbox', { name: "Write your article (in markdown)" }).fill('we like to use playwright for automation');
    await page.getByRole('button', { name: "Publish Article" }).click();
    //we want to intercept the API call and get the slug id
    const articleResponse = await page.waitForResponse('https://conduit-api.bondaracademy.com/api/articles/');
    const articleResponseBody = await articleResponse.json();
    const slugId = articleResponseBody.article.slug;
    await (0, test_1.expect)(page.locator('.article-page h1')).toContainText("Playwright is awesome");
    await page.getByText("Home").click();
    await page.getByText('Global Feed').click();
    await (0, test_1.expect)(page.locator('app-article-list h1').first()).toContainText("Playwright is awesome");
    //we want to get the access token
    //   const response = await request.post('https://conduit-api.bondaracademy.com/api/users/login', {
    //   data: {
    //     "user":{"email":"arabella-test@test.com","password":"very-secret"}
    //   }
    // });
    // const responseBody = await response.json();
    // const accessToken = responseBody.user.token;
    //we commented the code above because now we are using the access token from auth.setup.ts
    const deleteArticleResponse = await request.delete(`https://conduit-api.bondaracademy.com/api/articles/${slugId}`);
    //     headers: {
    //   Authorization: `Token ${accessToken}`
    // }
    //we commented the code above because now we are using the access token from auth.setup.ts
    await page.getByText('Global Feed').click();
    (0, test_1.expect)(deleteArticleResponse.status()).toEqual(204);
    //RECAP: in this test we created a new test to test the article creation and we are deleting it using the API call
    // in order to do this we intercept the browser API calls using page.waitForResponse method. this method provides the api call's object, then we can get the response body (json format)
    // and get the slugId
    //then make a request to delete the artcile providing the slugId as a part of the URL and make assertion that the artcile was indeed deleted 
});
// the next lesson is not an actual test, but a configuration to use the same authentication throghout all tests
// first, we created a new folder .auth which we also put in .gitignore
// then we created a file auth.setup.ts where we moved the steps related to authentication 
// authentication is saved now in .auth/user.json and then this state is shared across other tests 
// in playwright.config.ts we crated a new project called setup and then in all other projects we put storageState: and the path .auth/user.json
// also for all the other projects we put dependencies: setup, so that before those projects are ran, the setup project need to be finished 
// after all this, everytime we ran the tests, authentication will happen only once- all other tests will share the authentication
// API authentication lesson - again, not an actual test, but we replaced the authentication process by just calling the API and saving our token inside of the user.json
// because this is the way that our application is authenticated in this particular case
// and also we know that our access token is needed when making API calls 
// and in order to reuse this value again and again inside of the test and avoid calling the autherization URL multiple times for every test 
// we save the value of the access token in auth.setup.ts with process.env['TOKEN_NAME'] = acessToken
// then we configure playwight.config.ts file by adding in use block extraHTTPHeaders and put 'Autherization': `Token ${process.env.TOKEN_NAME}`
// and then we can simply remove all those instances of calling the autherization URL/ headers inside of the API call  
