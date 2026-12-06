import { AppModule } from '../app.module';
import { RouterTestingModule } from '@angular/router/testing';
import { ComponentFixture, TestBed, async } from '@angular/core/testing';

import { ConnectComponent } from './connect.component';

describe('ConnectComponent', () => {
  let component: ConnectComponent;
  let fixture: ComponentFixture<ConnectComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [AppModule, RouterTestingModule]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ConnectComponent);
    component = fixture.componentInstance;
  });

  [
    [1, 1, 'monochrome_light'], [1, 2, 'pride'],
    [2, 1, 'valentine'], [2, 14, 'valentine'], [2, 15, 'pride'],
    [6, 1, 'pride'], [7, 3, 'pride'], [7, 4, 'independence'], [7, 5, 'pride'],
    [10, 1, 'halloween'], [10, 31, 'halloween'], [11, 1, 'pride'],
    [12, 1, 'christmas'], [12, 25, 'christmas'], [12, 26, 'pride'], [12, 31, 'monochrome_light']
  ].forEach(([month, day, theme]) => {
    it('applies ' + theme + ' on ' + month + '/' + day + ' to both layouts', () => {
      jasmine.clock().mockDate(new Date(2026, Number(month) - 1, Number(day), 12));
      try {
        fixture.detectChanges();
        for (const layout of ['desktop', 'mobile']) {
          expect(fixture.nativeElement.querySelector('.' + theme + ' .' + layout + '-version')).toBeTruthy();
        }
      } finally {
        jasmine.clock().uninstall();
      }
    });
  });

  it('cycles from the final seasonal theme back to the first', () => {
    fixture.detectChanges();
    component.setTheme('valentine');
    fixture.nativeElement.querySelector('#center').click();
    expect(component.currentTheme).toBe('christmas');
  });
});
