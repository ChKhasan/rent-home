import { Injectable, signal } from '@angular/core';
import { RequestService } from '../request/request.service';
import { environment } from '@environments';
import { finalize, map, Observable, of, shareReplay, tap } from 'rxjs';

export interface RegionOption {
  id: number;
  name: string;
  level: number;
  parent: number | null;
  map_center?: [number, number] | null;
  map_bounds?: [[number, number], [number, number]] | null;
}

type DictionaryResponse<T> = T[] | { results?: T[] };

@Injectable({
  providedIn: 'root',
})
export class DictionaryService {
  private readonly regionOptions = signal<RegionOption[]>([]);
  private readonly districtOptions = signal<RegionOption[]>([]);
  get regions() { return this.regionOptions(); }
  set regions(rows: RegionOption[]) { this.regionOptions.set(rows); }
  get districts() { return this.districtOptions(); }
  set districts(rows: RegionOption[]) { this.districtOptions.set(rows); }
  private regionsRequest?: Observable<RegionOption[]>;
  private pendingDistricts?: { parent: number; request: Observable<RegionOption[]> };

  constructor(private requestService: RequestService) {}

  loadRegions(force = false): Observable<RegionOption[]> {
    if (!force && this.regions.length) return of(this.regions);
    if (!force && this.regionsRequest) return this.regionsRequest;

    const request = this.requestService
      .getData<DictionaryResponse<RegionOption>>(environment.urls.GET_REGIONS, {
        level: 1,
        page_size: 100,
      })
      .pipe(
        map((response) => this.rowsOf(response)),
        tap((regions) => (this.regions = regions)),
        finalize(() => {
          if (this.regionsRequest === request) this.regionsRequest = undefined;
        }),
        shareReplay({ bufferSize: 1, refCount: false }),
      );

    this.regionsRequest = request;
    return request;
  }

  loadDistricts(parent: number): Observable<RegionOption[]> {
    return this.requestService
      .getData<DictionaryResponse<RegionOption>>(environment.urls.GET_REGIONS, {
        level: 2,
        parent,
        page_size: 100,
      })
      .pipe(map((response) => this.rowsOf(response)));
  }

  __GET_REGIONS() {
    return this.loadRegions().subscribe({
      error: () => (this.regions = []),
    });
  }

  __GET_DISTRICTS(params?: { parent?: number }) {
    const parent = Number(params?.parent);
    if (!Number.isFinite(parent) || parent <= 0) {
      this.pendingDistricts = undefined;
      this.districts = [];
      return of([]).subscribe();
    }
    if (this.pendingDistricts?.parent !== parent) {
      const request = this.loadDistricts(parent).pipe(
        tap(rows => {
          if (this.pendingDistricts?.request === request) this.districts = rows;
        }),
        finalize(() => {
          if (this.pendingDistricts?.request === request) this.pendingDistricts = undefined;
        }),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
      this.pendingDistricts = { parent, request };
    }
    return this.pendingDistricts.request.subscribe({
      error: () => {
        if (this.pendingDistricts?.parent === parent) this.districts = [];
      },
    });
  }

  private rowsOf<T>(response: DictionaryResponse<T>): T[] {
    if (Array.isArray(response)) return response;
    return Array.isArray(response?.results) ? response.results : [];
  }
}
