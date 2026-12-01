/**
 * QuickVenue date offers.
 *
 * Venues describe an offer with two custom listing fields, created in Sharetribe Console
 * (Build > Listings > Listing fields):
 * - offer_date      (text)   the offer's date as YYYY-MM-DD, e.g. "2027-02-22"
 *                            (free text such as "Sun 22 Feb" is still shown as typed)
 * - standard_price  (number) the venue's usual price in whole dollars, e.g. 140
 *
 * The listing's own price is the offer price.
 */

/**
 * Read the offer details of a listing.
 *
 * @param {Object} listing API entity
 * @returns {{offerDate: string|null, standardPrice: number|null, savingPercent: number|null}}
 *   standardPrice and savingPercent are only set when the usual price is higher than the offer.
 */
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Parse a YYYY-MM-DD string into its parts. Returns null for anything else.
 * Calendar dates are handled as plain dates (UTC), so they never shift with time zones.
 *
 * @param {string} value
 * @returns {{year: number, month: number, day: number, weekday: number}|null} month is 1-12
 */
export const parseIsoDate = value => {
  const match = typeof value === 'string' ? value.trim().match(ISO_DATE) : null;
  if (!match) {
    return null;
  }
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }
  return { year, month, day, weekday: date.getUTCDay() };
};

/**
 * Build a YYYY-MM-DD string.
 *
 * @param {number} year
 * @param {number} month 1-12
 * @param {number} day
 * @returns {string}
 */
export const toIsoDate = (year, month, day) =>
  `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

/**
 * Show an offer date the QuickVenue way: "2027-02-22" -> "Mon 22 Feb".
 * Anything that is not a YYYY-MM-DD date is returned as typed.
 *
 * @param {string} value
 * @returns {string|null}
 */
export const formatOfferDate = value => {
  const parts = parseIsoDate(value);
  if (!parts) {
    return value ? String(value) : null;
  }
  return `${WEEKDAYS[parts.weekday]} ${parts.day} ${MONTHS[parts.month - 1]}`;
};

export const getOfferDetails = listing => {
  const { price, publicData } = listing?.attributes || {};
  const offerDate = formatOfferDate(publicData?.offer_date);
  const standardPrice = Number(publicData?.standard_price);
  const offerPrice = price?.amount != null ? price.amount / 100 : null;
  const hasSaving =
    Number.isFinite(standardPrice) && offerPrice != null && standardPrice > offerPrice;
  const savingPercent = hasSaving
    ? Math.round(((standardPrice - offerPrice) / standardPrice) * 100)
    : null;
  return {
    offerDate,
    standardPrice: hasSaving ? standardPrice : null,
    savingPercent: savingPercent > 0 ? savingPercent : null,
  };
};

/**
 * Format a whole-dollar amount, e.g. 140 -> "$140".
 *
 * @param {number} value
 * @param {string} currency ISO 4217 code, defaults to AUD
 * @returns {string}
 */
export const formatWholeDollars = (value, currency = 'AUD') =>
  new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);

/**
 * Today's date in the visitor's own time zone, as YYYY-MM-DD.
 *
 * @param {Date} now
 * @returns {string}
 */
export const todayIsoDate = (now = new Date()) =>
  toIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());

/**
 * True when the listing is a date offer whose date is before today. Listings without a
 * YYYY-MM-DD offer date (plain venue profiles) never count as expired.
 *
 * @param {Object} listing API entity
 * @param {string} todayIso YYYY-MM-DD
 * @returns {boolean}
 */
export const isOfferExpired = (listing, todayIso = todayIsoDate()) => {
  const parts = parseIsoDate(listing?.attributes?.publicData?.offer_date);
  return parts ? toIsoDate(parts.year, parts.month, parts.day) < todayIso : false;
};

/**
 * Remove expired date offers from a list of listings, keeping everything else in order.
 *
 * @param {Array<Object>} listings
 * @param {string} todayIso YYYY-MM-DD
 * @returns {Array<Object>}
 */
export const withoutExpiredOffers = (listings, todayIso = todayIsoDate()) =>
  (listings || []).filter(l => !isOfferExpired(l, todayIso));

// QuickVenue keeps a numeric month (e.g. 202702) next to the offer date, so guests can
// browse offers by month. It is set automatically and never shown in forms.
export const OFFER_MONTH_KEY = 'offer_month';
export const AUTO_LISTING_FIELD_KEYS = [OFFER_MONTH_KEY];

/**
 * @param {string} iso YYYY-MM-DD
 * @returns {number|null} e.g. 202702
 */
export const offerMonthFromIso = iso => {
  const parts = parseIsoDate(iso);
  return parts ? parts.year * 100 + parts.month : null;
};

/**
 * When publicData carries offer_date, set offer_month to match (null clears it).
 * publicData without offer_date is returned unchanged.
 *
 * @param {Object} publicData
 * @returns {Object}
 */
export const withOfferMonth = publicData => {
  if (!publicData || !Object.prototype.hasOwnProperty.call(publicData, 'offer_date')) {
    return publicData;
  }
  return { ...publicData, [OFFER_MONTH_KEY]: offerMonthFromIso(publicData.offer_date) };
};

/**
 * Listing field configs without the automatic ones, for forms, filters and display.
 *
 * @param {Array<Object>} configs
 * @returns {Array<Object>}
 */
export const withoutAutoListingFields = configs =>
  (configs || []).filter(c => !AUTO_LISTING_FIELD_KEYS.includes(c?.key));
