import { parseIsoDate, toIsoDate } from '../../util/offers';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

// Fridays, Saturdays and Sundays are the dates venues most want to fill
const PEAK_WEEKDAYS = [5, 6, 0];

/**
 * Offer status of a listing for the calendar.
 *
 * @param {Object} listing ownListing entity
 * @returns {'live'|'paused'|'draft'|'pending'}
 */
export const offerStatus = listing => {
  const state = listing?.attributes?.state;
  if (state === 'published') return 'live';
  if (state === 'closed') return 'paused';
  if (state === 'pendingApproval') return 'pending';
  return 'draft';
};

/**
 * Group the venue's listings by their offer date (YYYY-MM-DD).
 * Listings without a valid date are returned separately so the venue can fix them.
 *
 * @param {Array<Object>} listings ownListing entities
 * @returns {{byDate: Object<string, Array<Object>>, undated: Array<Object>}}
 */
export const groupListingsByOfferDate = listings => {
  const byDate = {};
  const undated = [];
  (listings || []).forEach(listing => {
    const value = listing?.attributes?.publicData?.offer_date;
    const parts = parseIsoDate(value);
    if (!parts) {
      undated.push(listing);
      return;
    }
    const key = toIsoDate(parts.year, parts.month, parts.day);
    byDate[key] = [...(byDate[key] || []), listing];
  });
  return { byDate, undated };
};

/**
 * The cells of a month grid, Monday first. Leading and trailing cells outside the
 * month are null.
 *
 * @param {number} year
 * @param {number} month 1-12
 * @param {Object<string, Array<Object>>} byDate listings grouped by date
 * @param {string} todayIso YYYY-MM-DD
 * @returns {Array<null|{iso: string, day: number, weekday: number, offers: Array<Object>, isPast: boolean, isToday: boolean, isPeakWithoutOffer: boolean}>}
 */
export const buildMonthCells = (year, month, byDate, todayIso) => {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const leading = (firstWeekday + 6) % 7; // Monday = 0

  const cells = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = toIsoDate(year, month, day);
    const weekday = (firstWeekday + day - 1) % 7;
    const offers = byDate[iso] || [];
    const isPast = iso < todayIso;
    cells.push({
      iso,
      day,
      weekday,
      offers,
      isPast,
      isToday: iso === todayIso,
      isPeakWithoutOffer: !isPast && offers.length === 0 && PEAK_WEEKDAYS.includes(weekday),
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
};

/**
 * Move a { year, month } by a number of months.
 *
 * @param {{year: number, month: number}} ym month is 1-12
 * @param {number} delta
 * @returns {{year: number, month: number}}
 */
export const shiftMonth = ({ year, month }, delta) => {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
};

/**
 * Today's date in the venue's own time zone, as YYYY-MM-DD.
 *
 * @param {Date} now
 * @returns {string}
 */
export const localTodayIso = (now = new Date()) =>
  toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
