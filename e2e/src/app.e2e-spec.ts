import { browser } from 'protractor';
import { AppPage } from './app.po';

describe('Main navigation', () => {
  it('opens the résumé from the home page', async () => {
    const page = new AppPage();
    await page.navigateTo();
    expect(await browser.getCurrentUrl()).toMatch(/\/home$/);
    await page.openResume();
    expect(await browser.getCurrentUrl()).toMatch(/\/resume$/);
    expect(await page.employmentHeading().isDisplayed()).toBe(true);
  });
});
