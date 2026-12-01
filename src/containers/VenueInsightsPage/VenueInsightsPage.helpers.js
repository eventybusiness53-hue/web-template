import { getOfferDetails } from '../../util/offers';
import { offerStatus } from '../VenueCalendarPage/VenueCalendarPage.helpers';

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
export const MONTHS_SHOWN = 6;
export const TOP_LISTINGS = 5;

const monthKey = date => `${date.getFullYear()}-${date.getMonth()}`;

/**
 * Enquiries per calendar month for the last few months, oldest first.
 *
 * @param {Array<Object>} transactions
 * @param {Date} now
 * @param {number} months
 * @returns {Array<{label: string, count: number}>}
 */
export const enquiriesByMonth = (transactions, now = new Date(), months = MONTHS_SHOWN) => {
  const buckets = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ key: monthKey(d), label: MONTH_SHORT[d.getMonth()], count: 0 });
  }
  const byKey = Object.fromEntries(buckets.map(b => [b.key, b]));
  (transactions || []).forEach(tx => {
    const created = tx?.attributes?.createdAt;
    if (created instanceof Date) {
      const bucket = byKey[monthKey(created)];
      if (bucket) bucket.count += 1;
    }
  });
  return buckets.map(({ label, count }) => ({ label, count }));
};

/**
 * Listings that received the most enquiries.
 *
 * @param {Array<Object>} transactions with their listing included
 * @param {number} max
 * @returns {Array<{id: string, title: string, count: number}>}
 */
export const topListingsByEnquiries = (transactions, max = TOP_LISTINGS) => {
  const counts = {};
  (transactions || []).forEach(tx => {
    const listing = tx?.listing;
    if (!listing?.id) return;
    const id = listing.id.uuid;
    counts[id] = counts[id] || { id, title: listing.attributes?.title || '', count: 0 };
    counts[id].count += 1;
  });
  return Object.values(counts)
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))
    .slice(0, max);
};

/**
 * What guests told us in their enquiries (from protectedData.quickvenueEnquiry).
 *
 * @param {Array<Object>} transactions
 * @returns {{withDetails: number, averageGuests: number|null, flexiblePercent: number|null, averageBudget: number|null}}
 */
export const guestInsights = transactions => {
  const details = (transactions || [])
    .map(tx => tx?.attributes?.protectedData?.quickvenueEnquiry)
    .filter(d => d && typeof d === 'object');
  const avg = values =>
    values.length ? Math.round(values.reduce((sum, v) => sum + v, 0) / values.length) : null;
  const guests = details.map(d => d.guests).filter(n => Number.isFinite(n) && n > 0);
  const budgets = details.map(d => d.budget).filter(n => Number.isFinite(n) && n > 0);
  const flexAnswers = details.map(d => d.dateFlexible).filter(v => typeof v === 'boolean');
  return {
    withDetails: details.length,
    averageGuests: avg(guests),
    averageBudget: avg(budgets),
    flexiblePercent: flexAnswers.length
      ? Math.round((flexAnswers.filter(Boolean).length / flexAnswers.length) * 100)
      : null,
  };
};

/**
 * Counts of the venue's offers by status, and how many show a saving.
 *
 * @param {Array<Object>} listings ownListing entities
 * @returns {{live: number, paused: number, draft: number, withSaving: number}}
 */
export const offerCounts = listings => {
  const counts = { live: 0, paused: 0, draft: 0, withSaving: 0 };
  (listings || []).forEach(listing => {
    const status = offerStatus(listing);
    if (status === 'live') counts.live += 1;
    else if (status === 'paused') counts.paused += 1;
    else counts.draft += 1;
    if (getOfferDetails(listing).savingPercent) counts.withSaving += 1;
  });
  return counts;
};
