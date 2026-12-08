import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EMPTY } from 'rxjs';
import { Destinos } from './destinos';
import { OpenMeteoService } from '../../services/open-meteo-service';

describe('Destinos', () => {
  let component: Destinos;
  let fixture: ComponentFixture<Destinos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Destinos],
      providers: [
        provideRouter([]),
        { provide: OpenMeteoService, useValue: { forecast: () => EMPTY } },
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
