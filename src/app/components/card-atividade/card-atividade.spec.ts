import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CardAtividade } from './card-atividade';

describe('CardAtividade', () => {
  let component: CardAtividade;
  let fixture: ComponentFixture<CardAtividade>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardAtividade],
    }).compileComponents();

    fixture = TestBed.createComponent(CardAtividade);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('attractions', ['Museum']);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the destination activities', () => {
    fixture.componentRef.setInput('attractions', ['Museum', 'Local market']);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Museum');
    expect(text).toContain('Local market');
  });
});
