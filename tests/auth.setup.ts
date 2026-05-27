import {test as setup} from '@playwright/test';
import user from '../.auth/user.json';
import fs from 'fs'; //import in js to work with files 

const authFile = '.auth/user.json';

setup('authentication', async ({request}) => {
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
      "user":{"email":"arabella-test@test.com","password":"very-secret"}
    }
  });

    const responseBody = await response.json();
    const accessToken = responseBody.user.token;

    user.origins[0].localStorage[0].value = accessToken;
    fs.writeFileSync(authFile, JSON.stringify(user));

    process.env['ACCESS_TOKEN'] = accessToken;
});