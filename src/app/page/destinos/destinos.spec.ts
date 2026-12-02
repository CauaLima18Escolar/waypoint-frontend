import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EMPTY } from 'rxjs';
import { Destinos } from './destinos';
import { WeatherService } from '../../lib/weather';

describe('Destinos', () => {
  let component: Destinos;
  let fixture: ComponentFixture<Destinos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Destinos],
      providers: [
        provideRouter([]),
        { provide: WeatherService, useValue: { forecast: () => EMPTY } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Destinos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
