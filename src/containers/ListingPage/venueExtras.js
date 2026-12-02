import { createAsyncThunk } from '@reduxjs/toolkit';

import { denormalisedResponseEntities } from '../../util/data';
import { storableError } from '../../util/errors';
import { isOfferExpired, parseIsoDate, todayIsoDate } from '../../util/offers';

/**
 * The venue owner's other listings with offer dates (each date is its own listing).
 * No reducer: the calendar keeps them in its own state.
 */
export const fetchVenueOfferDates = createAsyncThunk(
  'app/ListingPage/fetchVenueOfferDates',
  ({ authorId }, { extra: sdk, rejectWithValue }) =>
    sdk.listings
      .query({
        authorId,
        perPage: 100,
        'fields.listing': ['title', 'price', 'publicData.offer_date', 'publicData.standard_price'],
      })
      .then(response => denormalisedResponseEntities(response))
      .catch(e => rejectWithValue(storableError(e)))
);

/**
 * Offer dates by ISO date, skipping past ones. When two listings share a date, the first wins.
 *
 * @param {Array<Object>} listings
 * @param {string} todayIso
 * @returns {Object} { 'YYYY-MM-DD': listing }
 */
export const offersByDate = (listings, todayIso = todayIsoDate()) =>
  (listings || []).reduce((acc, l) => {
    const iso = l?.attributes?.publicData?.offer_date;
    if (iso && parseIsoDate(iso) && !isOfferExpired(l, todayIso) && !acc[iso]) {
      acc[iso] = l;
    }
    return acc;
  }, {});

const pad = n => String(n).padStart(2, '0');

/**
 * Weeks for one month, Monday first. Each day is { iso, day } or null for padding.
 *
 * @param {number} year
 * @param {number} month 1-12
 * @returns {Array<Object|null>}
 */
export const monthDays = (year, month) => {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const lead = (first.getUTCDay() + 6) % 7; // Monday = 0
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const days = Array.from({ length: lead }, () => null);
  for (let d = 1; d <= length; d++) {
    days.push({ iso: `${year}-${pad(month)}-${pad(d)}`, day: d });
  }
  return days;
};

/**
 * The two months to show: the month of the selected date (or this month), and the next.
 *
 * @param {string} [selectedIso]
 * @param {string} todayIso
 * @returns {Array<{year: number, month: number}>}
 */
export const calendarMonths = (selectedIso, todayIso) => {
  const base = parseIsoDate(selectedIso) || parseIsoDate(todayIso);
  const next =
    base.month === 12
      ? { year: base.year + 1, month: 1 }
      : { year: base.year, month: base.month + 1 };
  return [{ year: base.year, month: base.month }, next];
};
