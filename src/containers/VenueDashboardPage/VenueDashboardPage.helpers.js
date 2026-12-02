import { isOfferExpired, parseIsoDate, toIsoDate } from '../../util/offers';
import { groupListingsByOfferDate } from '../VenueCalendarPage/VenueCalendarPage.helpers';

// Fridays, Saturdays and Sundays
const PEAK_WEEKDAYS = [5, 6, 0];
export const QUIET_DATE_WINDOW_DAYS = 60;
export const MAX_QUIET_DATES = 8;

const addDays = (iso, days) => {
  const p = parseIsoDate(iso);
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day + days));
  return toIsoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};

/**
 * Upcoming Fridays, Saturdays and Sundays that have no offer of any status.
 *
 * @param {Object<string, Array<Object>>} byDate listings grouped by offer date
 * @param {string} todayIso YYYY-MM-DD
 * @param {number} windowDays how far ahead to look
 * @param {number} max maximum number of dates to return
 * @returns {Array<string>} YYYY-MM-DD dates, soonest first
 */
export const findQuietDates = (
  byDate,
  todayIso,
  windowDays = QUIET_DATE_WINDOW_DAYS,
  max = MAX_QUIET_DATES
) => {
  const dates = [];
  for (let i = 0; i <= windowDays && dates.length < max; i++) {
    const iso = addDays(todayIso, i);
    const { weekday } = parseIsoDate(iso);
    if (PEAK_WEEKDAYS.includes(weekday) && !(byDate[iso] && byDate[iso].length)) {
      dates.push(iso);
    }
  }
  return dates;
};

/**
 * Live offers from today onwards, soonest first.
 *
 * @param {Array<Object>} listings ownListing entities
 * @param {string} todayIso YYYY-MM-DD
 * @returns {Array<Object>}
 */
export const upcomingLiveOffers = (listings, todayIso) =>
  (listings || [])
    .filter(l => l?.attributes?.state === 'published')
    .map(l => ({ listing: l, date: parseIsoDate(l.attributes.publicData?.offer_date) }))
    .filter(({ date }) => date)
    .map(({ listing, date }) => ({
      listing,
      iso: toIsoDate(date.year, date.month, date.day),
    }))
    .filter(({ iso }) => iso >= todayIso)
    .sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : 0))
    .map(({ listing }) => listing);

/**
 * Enquiries that need the venue's reply, longest-waiting first.
 *
 * @param {Array<{tx: Object, stateData: Object}>} items transactions with their state data
 * @returns {Array<{tx: Object, stateData: Object}>}
 */
export const enquiriesNeedingReply = items =>
  (items || [])
    .filter(({ stateData }) => stateData?.actionNeeded)
    .sort((a, b) => {
      const at = a.tx.attributes?.lastTransitionedAt?.getTime?.() || 0;
      const bt = b.tx.attributes?.lastTransitionedAt?.getTime?.() || 0;
      return at - bt;
    });

/**
 * Everything the dashboard shows, worked out from the loaded data.
 *
 * @param {Object} params
 * @param {Array<Object>} params.listings ownListing entities
 * @param {Array<{tx: Object, stateData: Object}>} params.enquiries
 * @param {string} params.todayIso YYYY-MM-DD
 */
export const summariseDashboard = ({ listings, enquiries, todayIso }) => {
  const { byDate } = groupListingsByOfferDate(listings);
  const liveOffers = upcomingLiveOffers(listings, todayIso);
  return {
    pastLiveOffers: (listings || []).filter(
      l => l?.attributes?.state === 'published' && isOfferExpired(l, todayIso)
    ),
    needsReply: enquiriesNeedingReply(enquiries),
    liveOffers,
    quietDates: findQuietDates(byDate, todayIso),
    hasListings: (listings || []).length > 0,
  };
};

/**
 * The venue's setup checklist: what a new venue needs to do before guests can find and
 * book it. Items link to where each step is done.
 *
 * @param {Object} params
 * @param {Object} params.currentUser
 * @param {Array<Object>} params.listings the venue's own listings (with images)
 * @param {string} params.todayIso
 * @returns {Array<{key: string, done: boolean, link: {name: string, params?: Object}}>}
 */
export const setupChecklist = ({ currentUser, listings = [], todayIso }) => {
  const published = listings.filter(l => l?.attributes?.state === 'published');
  const hasPhotoListing = listings.some(l => (l?.images || []).length > 0);
  const hasUsualPrice = listings.some(l => Number(l?.attributes?.publicData?.standard_price) > 0);
  const hasUpcomingOffer = published.some(l => {
    const iso = l?.attributes?.publicData?.offer_date;
    return iso && iso >= todayIso;
  });
  return [
    {
      key: 'profile',
      done: !!currentUser?.profileImage?.id,
      link: { name: 'ProfileSettingsPage' },
    },
    {
      key: 'listing',
      done: hasPhotoListing,
      link: listings.length > 0 ? { name: 'ManageListingsPage' } : { name: 'NewListingPage' },
    },
    { key: 'usualPrice', done: hasUsualPrice, link: { name: 'ManageListingsPage' } },
    { key: 'offer', done: hasUpcomingOffer, link: { name: 'VenueCalendarPage' } },
    {
      key: 'payouts',
      done: !!currentUser?.attributes?.stripeConnected,
      link: { name: 'StripePayoutPage' },
    },
  ];
};
