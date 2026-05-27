"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const test_1 = require("@playwright/test");
const user_json_1 = __importDefault(require("../.auth/user.json"));
const fs_1 = __importDefault(require("fs")); //import in js to work with files 
const authFile = '.auth/user.json';
(0, test_1.test)('authentication', async ({ request }) => {
    // this code authenticates through user interface
    // await page.goto('https://conduit.bondaracademy.com/');
    // await page.getByText('Sign In').click();
    // await page.getByRole('textbox', {name: "Email"}).fill('arabella-test@test.com');
    // await page.getByRole('textbox', {name: "Password"}).fill('very-secret');
    // await page.getByRole('button').click();
    // await page.waitForResponse('https://conduit-api.bondaracademy.com/api/tags');
    // await page.context().storageState({path: authFile});
    //now we want to authenticate using API calls 
    const response = await request.post('https://conduit-api.bondaracademy.com/api/users/login', {
        data: {
            "user": { "email": "arabella-test@test.com", "password": "very-secret" }
        }
    });
    const responseBody = await response.json();
    const accessToken = responseBody.user.token;
    user_json_1.default.origins[0].localStorage[0].value = accessToken;
    fs_1.default.writeFileSync(authFile, JSON.stringify(user_json_1.default));
    process.env['ACCESS_TOKEN'] = accessToken;
});
