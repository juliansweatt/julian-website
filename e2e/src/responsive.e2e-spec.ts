import { expect, test } from '@playwright/test';
import resume from '../../src/assets/resume-source/resume.json';

test('animates the desktop orbits and responds to hover and theme changes', async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.goto('/connect');
  await expect(page.locator('.mobile-version')).toBeHidden();
  const planets = page.locator('.planet');
  await expect(planets).toHaveCount(6);
  const transform = await planets.first().evaluate(el => getComputedStyle(el).transform);
  await expect(planets.first()).not.toHaveCSS('transform', transform);
  for (const planet of await planets.all()) {
    await expect(planet).toHaveCSS('animation-iteration-count', /infinite/);
  }
  const rings = page.locator('[id^=orbit]');
  await expect.poll(() => rings.evaluateAll(els => els.every(el =>
    !el.getAnimations().length && getComputedStyle(el).borderTopColor === 'rgba(0, 0, 0, 0)')), { timeout: 7000 }).toBe(true);
  const center = page.locator('#center');
  await center.hover();
  for (const planet of await planets.all()) {
    await expect(planet).toHaveCSS('animation-play-state', 'paused');
  }
  for (const ring of await rings.all()) {
    await expect(ring).not.toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)');
  }
  const theme = page.locator('#css-theme-control');
  const before = await theme.getAttribute('class');
  await center.click();
  await expect(theme).not.toHaveClass(before!);
  await planets.first().hover({ force: true });
  await expect(planets.first()).toHaveCSS('animation-play-state', 'paused');
  for (const planet of (await planets.all()).slice(1)) {
    await expect(planet).toHaveCSS('animation-play-state', /^running/);
  }
});

test('drops the six mobile social links into view and opens their destinations', async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto('/connect');
  await expect(page.locator('.desktop-version')).toBeHidden();
  const links = page.locator('.mobile-version [role=link]');
  const names = ['Yelp', 'Instagram', 'GitHub', 'LinkedIn', 'YouTube', 'Twitter'];
  await expect(links).toHaveCount(names.length);
  // Intercept outbound navigation after the real click handler selects its destination.
  await page.evaluate(() => {
    (window as any).navigation.addEventListener('navigate', event => {
      document.body.dataset.destination = event.destination.url;
      event.preventDefault();
    });
  });
  for (const [i, name] of names.entries()) {
    const link = links.nth(i);
    await expect(link).toHaveAccessibleName(name);
    await expect(link).toHaveCSS('animation-name', /slide-down/);
    await expect.poll(() => link.evaluate(el => parseFloat(getComputedStyle(el).top))).toBeGreaterThan(0);
    await link.click();
    await expect(page.locator('body')).toHaveAttribute('data-destination', 'http://' + name.toLowerCase() + '.juliansweatt.com/');
  }
});

test('shows readable employment, expands both histories and links projects', async ({ page }) => {
  await page.goto('/resume');
  await expect(page.locator('app-employment .company').first()).toHaveText(/\S/);
  const detail = page.locator('app-employment .details').first();
  await expect(detail).toBeVisible();
  expect((await detail.innerText()).replace('chevron_right', '').trim()).toBeTruthy();
  expect(await detail.evaluate(el => {
    const rect = el.getBoundingClientRect();
    const text = document.createRange();
    text.selectNodeContents(el);
    return rect.width > 0 && rect.left >= 0 && rect.right <= innerWidth &&
      Array.from(text.getClientRects()).every(line => line.right <= rect.right + 1);
  })).toBe(true);
  const aws = page.locator('app-employment mat-card').filter({ hasText: 'Amazon Web Services' });
  const awsDetails = aws.locator('.details');
  const extra = aws.getByText('disconnect-on-session-timeout', { exact: true });
  const ipv6 = aws.getByText('Designed and implemented IPv6 firewall', { exact: false });
  const expand = aws.getByRole('button', { name: 'View more details for Amazon Web Services' });
  const focus = aws.locator('mat-card-title .job-focus');
  await expect(focus.getByText('Focus', { exact: true })).toBeVisible();
  await expect(focus.locator('.job-focus-text')).toHaveText('AWS Wavelength, AWS EC2 Core, AWS Client VPN, and AWS Verified Access');
  await expect(awsDetails).toHaveCount(5);
  await expect(awsDetails.first()).toContainText('Invented a patented cross-region autoscaling system that automatically redistributed workloads based on latency, cost, and availability, which is used to host Amazon retail traffic.');
  await expect(awsDetails.first().locator('cite')).toHaveText('U.S. Patent 12,596,593 B1');
  await expect(awsDetails.first().locator('cite')).toHaveCSS('font-style', 'italic');
  expect(await awsDetails.first().evaluate(el => {
    const [chevron, copy] = Array.from(el.children, child => child.getBoundingClientRect());
    return Math.abs(chevron.top - copy.top);
  })).toBeLessThan(1);
  await expect(awsDetails.nth(1)).toContainText("Designed the data plane components of AWS Client VPN's integration with AWS Transit Gateway and led a team of three engineers through implementation and launch.");
  await expect(awsDetails.last()).toContainText('Led delivery of Linux kernel encryption offload for AWS Client VPN, increasing measured peak throughput 4–8× and reducing CPU usage by 63% for the same traffic volume.');
  await expect(ipv6).toBeVisible();
  await expect(ipv6).toContainText('Designed and implemented IPv6 firewall and authorization controls in Python and C for AWS Client VPN’s IPv6 support launch.');
  await expect(aws).not.toContainText('The firewall shipped on schedule');
  await expect(aws).not.toContainText('Designed and developed cloud software across');
  await expect(extra).toHaveCount(0);
  await expect(expand).toHaveAttribute('aria-expanded', 'false');
  const primaryBullets = await awsDetails.allTextContents();
  const patentLink = awsDetails.first().getByRole('link', { name: 'Open reference' });
  await expect(patentLink).toHaveAttribute('href', /downloadPdf\/12596593$/);
  await expect(patentLink.locator('mat-icon')).toHaveText('link');
  await expect(patentLink.getByText('Ref', { exact: true })).toBeVisible();
  await expand.click();
  await expect(awsDetails).toHaveCount(8);
  expect((await awsDetails.allTextContents()).slice(0, 5)).toEqual(primaryBullets);
  await expect(awsDetails.nth(5).locator('code')).toHaveText('disconnect-on-session-timeout');
  await expect(awsDetails.nth(5)).toContainText('re-authenticate when VPN sessions expired and reached 37% adoption by December 2026. The feature also cut reconnection downtime from 2 minutes to under 5 seconds.');
  await expect(awsDetails.nth(6)).toContainText('Built AI workflows');
  await expect(awsDetails.nth(7)).toContainText('Helped launch AWS Wavelength');
  await expect(awsDetails.nth(7)).toContainText('make the use of smaller AWS Regions easier');
  const collapse = aws.getByRole('button', { name: 'View fewer details for Amazon Web Services' });
  await expect(collapse).toHaveAttribute('aria-expanded', 'true');
  await collapse.click();
  await expect(extra).toHaveCount(0);
  for (const section of ['app-employment', 'app-education']) {
    const cards = page.locator(section + ' mat-card');
    const initial = await cards.count();
    expect(initial).toBeGreaterThan(0);
    const show = page.locator(section + ' button.show');
    await show.click();
    await expect.poll(() => cards.count()).toBeGreaterThan(initial);
    await show.click();
    await expect(cards).toHaveCount(initial);
  }
  await page.context().route(url => resume.projects.some(project => project.link === url.href),
    route => route.fulfill({ body: 'Project' }));
  for (const project of resume.projects.filter(p => p.important && p.link)) {
    const title = page.locator('app-projects mat-card-title').filter({ has: page.getByText(project.name, { exact: true }) });
    const link = title.locator('a');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('href', project.link);
    const popup = page.waitForEvent('popup');
    await link.locator('.portfolio_link').click();
    const opened = await popup;
    await expect(opened).toHaveURL(project.link);
    await opened.close();
  }
});

test('sizes skills and filters each color group independently', async ({ page }) => {
  await page.goto('/resume');
  const tiles = page.locator('.gridTile:visible');
  await expect(tiles).toHaveCount(resume.skills.length);
  expect(new Set(await tiles.evaluateAll(els => els.map(el => getComputedStyle(el).width))).size).toBeGreaterThan(1);
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.locator('.gridContent > span').evaluateAll(labels => labels.every(el => {
    const container = el.parentElement;
    const style = getComputedStyle(container);
    const box = container.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(el);
    return Array.from(range.getClientRects()).every(rect =>
      rect.left >= box.left + parseFloat(style.paddingLeft) - 1 &&
      rect.right <= box.right - parseFloat(style.paddingRight) + 1 &&
      rect.top >= box.top + parseFloat(style.paddingTop) - 1 &&
      rect.bottom <= box.bottom - parseFloat(style.paddingBottom) + 1);
  }))).toBe(true);
  await expect.poll(() => page.locator('.gridContent > span').evaluateAll(labels => labels.every(el => {
    const label = el as HTMLElement;
    const container = label.parentElement;
    const style = getComputedStyle(container);
    const box = container.getBoundingClientRect();
    const height = box.height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const original = label.style.fontSize;
    label.style.fontSize = (parseFloat(getComputedStyle(label).fontSize) + 1) + 'px';
    const range = document.createRange();
    range.selectNodeContents(label);
    const tooLarge = label.getBoundingClientRect().height > height ||
      Array.from(range.getClientRects()).some(rect =>
        rect.left < box.left + parseFloat(style.paddingLeft) ||
        rect.right > box.right - parseFloat(style.paddingRight) ||
        rect.top < box.top + parseFloat(style.paddingTop) ||
        rect.bottom > box.bottom - parseFloat(style.paddingBottom));
    label.style.fontSize = original;
    return tooLarge;
  }))).toBe(true);
  const buttons = page.locator('.toggleButton');
  const colors = await buttons.evaluateAll(els => els.map(el => getComputedStyle(el).backgroundColor));
  expect(colors.length).toBe(new Set(resume.skills.map(skill => skill.category)).size);
  expect(new Set(colors).size).toBe(colors.length);
  const names = async () => (await page.locator('.gridContent:visible').allTextContents()).map(s => s.trim()).sort();
  const allNames = resume.skills.map(skill => skill.name).sort();
  expect(await names()).toEqual(allNames);
  for (const button of await buttons.all()) {
    const category = (await button.innerText()).trim();
    const sample = resume.skills.find(skill => skill.category === category)!;
    const tile = tiles.filter({ has: page.getByText(sample.name, { exact: true }) });
    await expect(tile.first()).toHaveCSS('background-color', await button.evaluate(el => getComputedStyle(el).backgroundColor));
    await button.click();
    await expect.poll(names).toEqual(resume.skills.filter(skill => skill.category !== category).map(skill => skill.name).sort());
    await button.click();
    await expect.poll(names).toEqual(allNames);
  }
});

test('changes palette and dark mode in the same document', async ({ page, isMobile }) => {
  await page.goto('/resume');
  await page.evaluate(() => { document.body.dataset.original = 'true'; });
  const toolbar = page.locator(isMobile ? 'mat-toolbar.mobile' : 'mat-toolbar.desktop');
  const controls = toolbar.locator('theme-selector button');
  const previous = await toolbar.evaluate(el => getComputedStyle(el).backgroundColor);
  await controls.first().click();
  await page.locator('.theme-dot').first().click();
  await expect(toolbar).not.toHaveCSS('background-color', previous);
  await expect(page.locator('.mainCard').first()).toHaveClass(/dark/);
  const card = page.locator('app-employment mat-card').first();
  await expect(card).toHaveCSS('color-scheme', 'dark');
  const dark = await card.evaluate(el => getComputedStyle(el).backgroundColor);
  await controls.last().click();
  await expect(card).not.toHaveCSS('background-color', dark);
  await controls.last().click();
  await expect(card).toHaveCSS('background-color', dark);
  await expect(page.locator('body')).toHaveAttribute('data-original', 'true');
  for (const palette of ['teal', 'purple', 'brown', 'red']) {
    await controls.first().click();
    const popup = page.locator('.theme-menu');
    await expect(popup.getByRole('menuitem')).toHaveCount(4);
    expect(await popup.evaluate(el => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.getByRole('menuitem', { name: palette + '-theme', exact: true }).click();
    await expect(page.locator('app-resume > span')).toHaveClass('dark-' + palette + '-theme');
    await expect(card).toHaveCSS('color-scheme', 'dark');
    await controls.last().click();
    await expect(card).toHaveCSS('color-scheme', 'light');
    await controls.last().click();
  }
  await page.reload();
  await expect(page.locator('app-resume > span')).toHaveClass('dark-red-theme');
});
