import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed, inject } from '@angular/core/testing';

import { JsonImportService } from './json-import.service';

describe('JsonImportService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [JsonImportService]
    });
  });

  it('should be created', inject([JsonImportService], (service: JsonImportService) => {
    expect(service).toBeTruthy();
  }));
});
