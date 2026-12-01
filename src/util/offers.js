/**
 * QuickVenue date offers.
 *
 * Venues describe an offer with two custom listing fields, created in Sharetribe Console
 * (Build > Listings > Listing fields):
 * - offer_date      (text)   e.g. "Sun 22 Feb"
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
export const getOfferDetails = listing => {
  const { price, publicData } = listing?.attributes || {};
  const offerDate = publicData?.offer_date || null;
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
