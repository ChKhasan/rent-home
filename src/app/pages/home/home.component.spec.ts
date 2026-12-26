import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { IAnnouncementListItem } from '@services/interfaces';

import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('links directly to available bus routes when no homes are published', () => {
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(req => req.url === '/api/announcement/').flush({ count: 0, results: [] });
    http.expectOne(req => req.url === '/api/home/recommendations/').flush([]);
    fixture.detectChanges();
    http.expectOne(req => req.url === '/api/transport/' && req.params.get('city') === 'namangan').flush([
      { ri: '101', name: '1 · Otchopar', type: 'BUS', has_geometry: true },
      { ri: '102', name: '2 · Chorsu', type: 'BUS', has_geometry: false },
    ]);
    fixture.detectChanges();
    const links = fixture.nativeElement.querySelectorAll('.home-routes__links a');
    expect(links.length).toBe(1);
    expect(links[0].getAttribute('href')).toContain('/map?transports=101');
  });

  it('avoids repeating a new home as a recommendation', () => {
    const homes = [{ id: 1 }, { id: 2 }] as IAnnouncementListItem[];
    component.announcements = [homes[0]];
    component.rec_announcements = homes;
    expect(component.distinctRecommendations).toEqual([homes[1]]);
  });

  it('labels regional sales separately when rentals are empty', () => {
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(req => req.url === '/api/announcement/').flush({ count: 0, results: [] });
    http.expectOne(req => req.url === '/api/home/recommendations/').flush([]);
    fixture.detectChanges();
    http.expectOne(req => req.url === '/api/regions/').flush({ results: [{ id: 12, name: 'Namangan viloyati' }] });
    http.expectOne(req => req.url === '/api/announcement/' &&
      req.params.get('deal_type') === 'SALE' && req.params.get('region') === '12')
      .flush({ results: [{ id: 30, title: 'Hovli', deal_type: 'SALE', images: [], total_price: 150000000 }] });
    fixture.detectChanges();
    const rail = fixture.nativeElement.querySelector('.listing-rail');
    expect(rail.querySelector('h2').textContent).toBe('Sotuvdagi uylar');
    expect(rail.querySelector('header a').getAttribute('href')).toContain('region=12&deal_type=SALE');
    expect(component.currentDealType).toBe('RENT');
  });
});
