import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, inject } from '@angular/core/testing';

import { JsonImportService } from './json-import.service';

describe('JsonImportService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), JsonImportService]
    });
  });

  it('should be created', inject([JsonImportService], (service: JsonImportService) => {
    expect(service).toBeTruthy();
  }));
});
