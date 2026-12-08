import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { GeocodingService } from './geocoding-service';

describe('GeocodingService', () => {
  let service: GeocodingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(GeocodingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
