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

  it('sends visitors to the source instead of the importing account', () => {
    component.announcement = { source_url: 'https://www.example.org/123/', user: { id: 7 } };
    fixture.detectChanges();
    const card = fixture.nativeElement;
    expect(card.querySelector('strong').textContent).toBe('example.org');
    expect(card.querySelector('a').href).toBe(component.announcement.source_url);
    expect(card.querySelector('.contact-actions')).toBeNull();
  });
});
