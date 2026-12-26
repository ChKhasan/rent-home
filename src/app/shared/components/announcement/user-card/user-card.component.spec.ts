import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserCardComponent } from './user-card.component';

describe('UserCardComponent', () => {
  let component: UserCardComponent;
  let fixture: ComponentFixture<UserCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserCardComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(UserCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links the agency portfolio while keeping the original seller as contact', () => {
    component.announcement = {
      source_url: 'https://example.org/sale', deal_type: 'SALE', publisher_type: 'AGENCY_AGENT',
      publisher: { type: 'AGENCY_AGENT', agency: { id: 21, name: 'Chinor' } },
    };
    fixture.detectChanges();
    const card = fixture.nativeElement;
    expect(card.textContent).toContain('Chinor');
    expect(card.textContent).toContain('sotuv shartlari');
    expect(card.querySelector('a[href="/agencies/21"]')).toBeTruthy();
    expect(card.querySelector('a.contact-action').href).toBe('https://example.org/sale');
    expect(card.querySelector('.contact-actions')).toBeNull();
  });

  it('sends visitors to the source instead of the importing account', () => {
    component.announcement = { source_url: 'https://www.example.org/123/', deal_type: 'RENT', user: { id: 7 } };
    fixture.detectChanges();
    const card = fixture.nativeElement;
    expect(card.textContent).toContain('ijara shartlari');
    expect(card.textContent).not.toContain('sotuv shartlari');
    expect(card.querySelector('strong').textContent).toBe('example.org');
    expect(card.querySelector('a').href).toBe(component.announcement.source_url);
    expect(card.querySelector('.contact-actions')).toBeNull();
  });
});
