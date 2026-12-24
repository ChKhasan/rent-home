import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Router } from '@angular/router';

import { BannerFilterComponent } from './banner-filter.component';

describe('BannerFilterComponent', () => {
  let component: BannerFilterComponent;
  let fixture: ComponentFixture<BannerFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BannerFilterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BannerFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('drops shared rent when searching for a sale even if the URL already matches', fakeAsync(() => {
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(false);
    component.selectOccupancy(true);
    component.selectDealType('SALE');
    component.search();
    tick();
    expect(navigate).toHaveBeenCalledWith(['/announcements'], { queryParams: { deal_type: 'SALE' } });
    component.selectDealType('RENT');
  }));
});
