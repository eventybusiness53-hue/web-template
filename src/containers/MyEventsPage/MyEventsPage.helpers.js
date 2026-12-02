import { parseIsoDate } from '../../util/offers';

/**
 * Where an event stands, from the transaction's process state name. Works across the
 * inquiry, negotiation, booking and purchase processes by matching state names.
 *
 * @param {string} stateName e.g. 'free-inquiry', 'offer-pending', 'accepted', 'canceled'
 * @returns {'enquiry'|'quote'|'booked'|'done'|'closed'}
 */
export const eventStatus = stateName => {
  const s = String(stateName || '').toLowerCase();
  if (/cancel|declin|expire|reject|withdraw/.test(s)) return 'closed';
  if (/review|complete|delivered|received/.test(s)) return 'done';
  if (/accept|purchas|paid|preauthori|confirm|booked|payment/.test(s)) return 'booked';
  if (/offer|quote|request|negotiat|counter/.test(s)) return 'quote';
  return 'enquiry';
};

/**
 * Whole-dollar saving for an event: the usual price less the offer price. Null when unknown.
 *
 * @param {Object} listing listing with price and publicData.standard_price
 * @returns {number|null}
 */
export const eventSaving = listing => {
  const usual = Number(listing?.attributes?.publicData?.standard_price);
  const amount = listing?.attributes?.price?.amount;
  if (!(usual > 0) || !(amount > 0)) return null;
  const saving = Math.round(usual - amount / 100);
  return saving > 0 ? saving : null;
};

/**
 * Splits events into upcoming (date today or later, or no date) and past, each sorted by date.
 *
 * @param {Array<{offerDate?: string}>} events
 * @param {string} todayIso YYYY-MM-DD
 * @returns {{upcoming: Array, past: Array}}
 */
export const splitEvents = (events, todayIso) => {
  const valid = iso => !!parseIsoDate(iso);
  const upcoming = events
    .filter(e => !valid(e.offerDate) || e.offerDate >= todayIso)
    .sort((a, b) => (a.offerDate || '9999').localeCompare(b.offerDate || '9999'));
  const past = events
    .filter(e => valid(e.offerDate) && e.offerDate < todayIso)
    .sort((a, b) => b.offerDate.localeCompare(a.offerDate));
  return { upcoming, past };
};
