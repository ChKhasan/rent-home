import { formatDate } from '@angular/common';

// Some browsers render the Uzbek short month as "M12". Keep the date local to Uzbekistan.
export function listingDate(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : formatDate(date, 'dd.MM.yyyy', 'en-US', '+0500');
}
