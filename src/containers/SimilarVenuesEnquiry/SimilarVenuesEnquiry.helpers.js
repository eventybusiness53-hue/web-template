import { isOfferExpired, parseIsoDate } from '../../util/offers';

export const MAX_SIMILAR_VENUES = 3;
const NEARBY_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

const daysBetween = (aIso, bIso) => {
  const a = parseIsoDate(aIso);
  const b = parseIsoDate(bIso);
  if (!a || !b) return null;
  const toUtc = d => Date.UTC(d.year, d.month - 1, d.day);
  return Math.round(Math.abs(toUtc(a) - toUtc(b)) / DAY_MS);
};

const usesInquiryProcess = listing =>
  (listing?.attributes?.publicData?.transactionProcessAlias || '').startsWith('default-inquiry/');

/**
 * Pick venues to send the same enquiry to: same offer date first, then offers within a
 * week of it, then other upcoming offers. Leaves out the venue already asked, other
 * listings of that venue owner, past offers and listings that can't take an enquiry.
 *
 * @param {Array<Object>} listings denormalised listings (with author)
 * @param {Object} current the listing the guest already enquired about
 * @param {string} todayIso YYYY-MM-DD
 * @param {number} max
 * @param {Object} [options]
 * @param {boolean} [options.anyProcess] include listings that don't take enquiries
 * @returns {Array<Object>}
 */
export const rankSimilarVenues = (
  listings,
  current,
  todayIso,
  max = MAX_SIMILAR_VENUES,
  options = {}
) => {
  const currentId = current?.id?.uuid;
  const currentAuthorId = current?.author?.id?.uuid;
  const targetDate = current?.attributes?.publicData?.offer_date;

  const score = listing => {
    const offerDate = listing.attributes?.publicData?.offer_date;
    if (!offerDate) return 1000;
    const fromTarget = targetDate ? daysBetween(offerDate, targetDate) : null;
    if (fromTarget === 0) return 0;
    if (fromTarget != null && fromTarget <= NEARBY_DAYS) return fromTarget;
    const fromToday = daysBetween(offerDate, todayIso);
    return 100 + (fromToday ?? 500);
  };

  return (listings || [])
    .filter(
      l =>
        l?.id?.uuid &&
        l.id.uuid !== currentId &&
        (!currentAuthorId || l.author?.id?.uuid !== currentAuthorId) &&
        (options.anyProcess || usesInquiryProcess(l)) &&
        !isOfferExpired(l, todayIso)
    )
    .map(l => ({ listing: l, score: score(l) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, max)
    .map(({ listing }) => listing);
};
