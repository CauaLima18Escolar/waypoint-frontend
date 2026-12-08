import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { OpenMeteoService } from './open-meteo-service';

describe('OpenMeteoService', () => {
  let service: OpenMeteoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(OpenMeteoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
