import { browser, by, element } from 'protractor';

export class AppPage {
  navigateTo() {
    return browser.get('/');
  }

  openResume() {
    return element(by.buttonText('Résumé')).click();
  }

  employmentHeading() {
    return element(by.cssContainingText('mat-card-title', 'Employment'));
  }
}
