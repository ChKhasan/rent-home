import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { MyAnnouncementsCardComponent } from './my-announcements-card.component';

describe('MyAnnouncementsCardComponent', () => {
  let component: MyAnnouncementsCardComponent;
  let fixture: ComponentFixture<MyAnnouncementsCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyAnnouncementsCardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MyAnnouncementsCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('identifies the assignee in the agency cabinet and omits unknown ratings and amenities', () => {
    fixture.componentRef.setInput('agencyMode', true);
    fixture.componentRef.setInput('announcement', {
      id: 21, images: [], title: 'Hovli', appartment_status: 0, room_count: 3, area: 130,
      location_is_approximate: true, currency: 'UZS', total_price: 215000000, deal_type: 'SALE',
      publisher: { responsible_person: { name: 'Ziyo' } },
      washing_machine: false, fridge: false, conditioner: false,
    });
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Mas’ul xodim');
    expect(text).toContain('Ziyo');
    expect(text).toContain('3 xona');
    expect(text).toContain('130 m²');
    expect(text).toContain('Taxminiy joylashuv');
    expect(text).not.toMatch(/Konditsioner|Muzlatgich|Kir yuvish|Juda yaxshi|Uy holati|UZS dan/);
  });

  it('shows reported amenities on personal cards and leaves out agency management fields', () => {
    fixture.componentRef.setInput('announcement', {
      id: 22, images: [], title: 'Kvartira', appartment_status: 8, fridge: true, currency: 'USD',
      total_price: 400, deal_type: 'RENT', publisher: { responsible_person: { name: 'Ziyo' } },
    });
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Uy holati');
    expect(text).toContain('Muzlatgich');
    expect(text).not.toMatch(/Mas’ul xodim|Ziyo|Taxminiy joylashuv|Konditsioner/);
  });
});
