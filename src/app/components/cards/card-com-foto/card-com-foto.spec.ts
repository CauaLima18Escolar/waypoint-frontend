import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EMPTY } from 'rxjs';
import { CardComFoto } from './card-com-foto';
import { DESTINATIONS } from '../../../data/destinations';
import { OpenMeteoService } from '../../../services/open-meteo-service';

describe('CardComFoto', () => {
  let component: CardComFoto;
  let fixture: ComponentFixture<CardComFoto>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardComFoto],
      providers: [
        provideRouter([]),
        { provide: OpenMeteoService, useValue: { forecast: () => EMPTY } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CardComFoto);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('destination', DESTINATIONS[0]);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
