import { $, $$, browser, by, element } from 'protractor';
import { Command } from 'selenium-webdriver/lib/command';

// The site's breakpoint uses device-width, so resizing the window alone is insufficient.
async function devTools(cmd: string, params: object) {
  const driver: any = browser.driver;
  driver.getExecutor().defineCommand('cdp', 'POST', '/session/:sessionId/goog/cdp/execute');
  await driver.schedule(new Command('cdp').setParameters({ cmd, params }), cmd);
}

const resume = require('../../src/assets/resume-source/resume.json');

for (const mobile of [false, true]) {
  describe(mobile ? 'Mobile site' : 'Desktop site', () => {
    const toolbar = mobile ? 'mat-toolbar.mobile' : 'mat-toolbar.desktop';

    beforeAll(async () => {
      await devTools('Emulation.setDeviceMetricsOverride', {
        width: mobile ? 390 : 1280, height: mobile ? 844 : 900, deviceScaleFactor: 1, mobile
      });
    });

    afterAll(async () => {
      await devTools('Emulation.clearDeviceMetricsOverride', {});
    });

    if (mobile) {
      it('drops six social links into view and opens their labeled destinations', async () => {
        await browser.get('/connect');
        const links = $$('.mobile-version [role=link]');
        const names = ['Yelp', 'Instagram', 'GitHub', 'LinkedIn', 'YouTube', 'Twitter'];
        expect(await links.count()).toBe(names.length);
        expect(await $('.desktop-version').isDisplayed()).toBe(false);
        // Observe the real click handler's navigation before leaving the local test server.
        await browser.executeScript(`
          navigation.addEventListener('navigate', event => {
            window.socialDestination = event.destination.url;
            event.preventDefault();
          });
        `);
        for (let i = 0; i < names.length; i++) {
          const name = names[i];
          const link = links.get(i);
          expect(await link.getAttribute('aria-label')).toBe(name);
          expect(await link.getCssValue('animation-name')).toContain('slide-down');
          await browser.wait(async () => parseFloat(await link.getCssValue('top')) > 0, 6000);
          await link.click();
          expect(await browser.executeScript('return window.socialDestination')).toBe(
            'http://' + name.toLowerCase() + '.juliansweatt.com/');
        }
      });
    } else {
      it('orbits the logo, reveals rings on hover, and pauses the hovered bubbles', async () => {
        await browser.get('/connect');
        expect(await $('.mobile-version').isDisplayed()).toBe(false);
        const planets = $$('.planet');
        expect(await planets.count()).toBe(6);
        const first = planets.first();
        const transform = await first.getCssValue('transform');
        await browser.wait(async () => await first.getCssValue('transform') !== transform, 3000);
        for (const planet of await planets.asElementFinders_()) {
          expect(await planet.getCssValue('animation-iteration-count')).toContain('infinite');
        }
        // Compute coordinates immediately before dispatching because the target is moving.
        async function hover(selector: string) {
          const point = await browser.executeScript<{x: number, y: number}>(`
            const r = document.querySelector(arguments[0]).getBoundingClientRect();
            return {x: r.x + r.width / 2, y: r.y + r.height / 2};
          `, selector);
          await devTools('Input.dispatchMouseEvent', {type: 'mouseMoved', ...point});
        }
        // Let the introductory ripple finish before attributing ring visibility to hover.
        await browser.wait(() => browser.executeScript<boolean>(`
          return Array.from(document.querySelectorAll('[id^=orbit]')).every(ring =>
            !ring.getAnimations().length && getComputedStyle(ring).borderTopColor === 'rgba(0, 0, 0, 0)');
        `), 6500);
        await hover('#center');
        for (const planet of await planets.asElementFinders_()) {
          expect(await planet.getCssValue('animation-play-state')).toBe('paused');
        }
        for (const ring of await $$('[id^=orbit]').asElementFinders_()) {
          await browser.wait(async () => await ring.getCssValue('border-top-color') !== 'rgba(0, 0, 0, 0)', 3000);
        }
        const previous = await $('#css-theme-control').getAttribute('class');
        await $('#center').click();
        expect(await $('#css-theme-control').getAttribute('class')).not.toBe(previous);
        await hover('#planet1');
        expect(await first.getCssValue('animation-play-state')).toBe('paused');
        for (let i = 1; i < 6; i++) {
          expect((await planets.get(i).getCssValue('animation-play-state')).split(', ')[0]).toBe('running');
        }
      });
    }

    it('shows readable employment, expands education and employment, and links projects', async () => {
      await browser.get('/resume');
      expect(await $$('app-employment .company').first().getText()).toBeTruthy();
      const detail = $$('app-employment .details').first();
      expect(await detail.isDisplayed()).toBe(true);
      expect((await detail.getText()).replace('chevron_right', '').trim()).toBeTruthy();
      expect(await browser.executeScript(`
        const r = arguments[0].getBoundingClientRect();
        return r.width > 0 && r.left >= 0 && r.right <= innerWidth;
      `, detail.getWebElement())).toBe(true);
      for (const section of ['app-employment', 'app-education']) {
        const cards = $$(section + ' mat-card');
        const initial = await cards.count();
        expect(initial).toBeGreaterThan(0);
        await $(section + ' button.show').click();
        expect(await cards.count()).toBeGreaterThan(initial);
        await $(section + ' button.show').click();
        expect(await cards.count()).toBe(initial);
      }
      for (const project of resume.projects.filter(p => p.important && p.link)) {
        const link = $('app-projects a[href="' + project.link + '"]');
        const chain = link.$('.portfolio_link');
        expect(await chain.isDisplayed()).toBe(true);
        // Capture the activated anchor at the end of click propagation, before Chrome opens a tab.
        await browser.executeScript(`
          window.projectDestination = null;
          window.addEventListener('click', event => {
            const anchor = event.target.closest('a');
            if (anchor && !event.defaultPrevented) window.projectDestination = anchor.href;
            event.preventDefault();
          }, {once: true});
        `);
        await chain.click();
        expect(await browser.executeScript('return window.projectDestination')).toBe(project.link);
        expect(await link.getAttribute('target')).toBe('_blank');
        expect(await link.element(by.xpath('../span[@class="name"]')).getText()).toBe(project.name);
      }
    });

    it('renders different skill tile sizes and filters each color group independently', async () => {
      await browser.get('/resume');
      const tiles = $$('.gridTile');
      const widths = await tiles.map(tile => tile.getCssValue('width'));
      expect(new Set(widths).size).toBeGreaterThan(1);
      const buttons = $$('.toggleButton');
      const colors = await buttons.map(button => button.getCssValue('background-color'));
      expect(colors.length).toBe(new Set(resume.skills.map(skill => skill.category)).size);
      expect(new Set(colors).size).toBe(colors.length);
      const skillNames = () => browser.executeScript<string[]>(`
        return Array.from(document.querySelectorAll('.gridContent'), tile => tile.textContent.trim());
      `);
      const expectedNames = resume.skills.map(skill => skill.name).sort();
      expect((await skillNames()).sort()).toEqual(expectedNames);
      for (const button of await buttons.asElementFinders_()) {
        const category = await button.getText();
        const color = await button.getCssValue('background-color');
        const sample = resume.skills.find(skill => skill.category === category);
        const tile = element(by.xpath('//mat-grid-tile[.//div[normalize-space(.)="' + sample.name + '"]]'));
        await browser.wait(async () => await tile.getCssValue('background-color') === color, 3000);
        await button.click();
        const remaining = resume.skills.filter(skill => skill.category !== category);
        expect((await skillNames()).sort()).toEqual(remaining.map(skill => skill.name).sort());
        await button.click();
        expect((await skillNames()).sort()).toEqual(expectedNames);
      }
    });

    it('updates the palette and dark mode in the same document', async () => {
      await browser.get('/resume');
      await browser.executeScript('localStorage.removeItem("theme")');
      await browser.refresh();
      await browser.executeScript('window.themeDocument = document');
      const controls = $$(toolbar + ' theme-selector button');
      const previous = await $(toolbar).getCssValue('background-color');
      await controls.first().click();
      await $$('.theme-dot').first().click();
      expect(await $(toolbar).getCssValue('background-color')).not.toBe(previous);
      expect(await $$('.mainCard').first().getAttribute('class')).toContain('dark');
      const card = $$('app-employment mat-card').first();
      const dark = await card.getCssValue('background-color');
      await controls.last().click();
      expect(await card.getCssValue('background-color')).not.toBe(dark);
      await controls.last().click();
      expect(await card.getCssValue('background-color')).toBe(dark);
      expect(await browser.executeScript('return window.themeDocument === document')).toBe(true);
      await browser.executeScript('localStorage.removeItem("theme")');
    });
  });
}
