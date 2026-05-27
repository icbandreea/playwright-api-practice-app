import {test as setup, expect} from '@playwright/test';

setup('delete article', async({request}) => {
    const deleteArticleResponse = await request.delete(`https://conduit-api.bondaracademy.com/api/articles/${process.env.SLUGID}`);
    expect(deleteArticleResponse.status()).toEqual(204);
});

// RECAP: Project Setup and Teardown
// You can create a global setup and teardown using a project level 
// for that, in playwright.config.ts you need to create a separate project thta will match a certain setup test (in our case newArticle.setup.ts)
//that will create a setup for you and match an additional project that will make a teardown (in our example articleCleanup.setup.ts) 
//then you just create a dependency inside of your test of the project that you want to run to depend on the project that controls your setup/ teardown 
// in our case: we have the following projects (setup - that deals with access token to login; 
// articleSetup - that deals with creating a new article so that the like counter starts from zero) - this is dependent to setup  and has a teardown: articleCleanup
// articleCleanup deals with deleting the newly created article 
// and then we have our actual test project likeCounter that has as dependency articleSetup
// so. when we run likeCounter -> articleSetup -> setup -> articleSetup -> articleCleanup



