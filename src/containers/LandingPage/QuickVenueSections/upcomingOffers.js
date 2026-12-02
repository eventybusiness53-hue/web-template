import { createAsyncThunk } from '@reduxjs/toolkit';

import { denormalisedResponseEntities } from '../../../util/data';
import { storableError } from '../../../util/errors';
import { createImageVariantConfig } from '../../../util/sdkLoader';
import { isOfferExpired, parseIsoDate } from '../../../util/offers';

export const UPCOMING_DAYS = 21;
export const MAX_UPCOMING = 8;
const DAY_MS = 24 * 60 * 60 * 1000;

const toUtc = iso => {
  const d = parseIsoDate(iso);
  return d ? Date.UTC(d.year, d.month - 1, d.day) : null;
};

/**
 * Whole days from today to the given date (0 = today), or null.
 */
export const daysUntil = (iso, todayIso) => {
  const a = toUtc(iso);
  const b = toUtc(todayIso);
  return a == null || b == null ? null : Math.round((a - b) / DAY_MS);
};

/**
 * Offers dated from today to `days` ahead, soonest first.
 *
 * @param {Array<Object>} listings
 * @param {string} todayIso YYYY-MM-DD
 * @returns {Array<Object>}
 */
export const pickUpcomingOffers = (listings, todayIso, days = UPCOMING_DAYS, max = MAX_UPCOMING) =>
  (listings || [])
    .map(listing => ({
      listing,
      days: daysUntil(listing?.attributes?.publicData?.offer_date, todayIso),
    }))
    .filter(
      ({ listing, days: d }) =>
        d != null && d >= 0 && d <= days && !isOfferExpired(listing, todayIso)
    )
    .sort((a, b) => a.days - b.days)
    .slice(0, max)
    .map(({ listing }) => listing);

/**
 * Load listings for the "Last-minute offers" row. No reducer: the section keeps them.
 */
export const fetchUpcomingOffers = createAsyncThunk(
  'app/QuickVenueSections/fetchUpcomingOffers',
  ({ listingImageConfig }, { extra: sdk, rejectWithValue }) => {
    const { aspectWidth = 1, aspectHeight = 1, variantPrefix = 'listing-card' } =
      listingImageConfig || {};
    const aspectRatio = aspectHeight / aspectWidth;
    return sdk.listings
      .query({
        perPage: 100,
        minStock: 1,
        stockMode: 'match-undefined',
        include: ['images', 'author'],
        'fields.listing': [
          'title',
          'geolocation',
          'price',
          'deleted',
          'state',
          'publicData.listingType',
          'publicData.transactionProcessAlias',
          'publicData.unitType',
          'publicData.cardStyle',
          'publicData.offer_date',
          'publicData.standard_price',
          'publicData.categoryLevel1',
          'publicData.max_guests',
          'publicData.capacity',
          'publicData.guest_capacity',
        ],
        'fields.user': ['profile.displayName', 'profile.abbreviatedName', 'profile.publicData'],
        'fields.image': [
          `variants.${variantPrefix}`,
          `variants.${variantPrefix}-2x`,
          'variants.scaled-small',
          'variants.scaled-medium',
        ],
        ...createImageVariantConfig(`${variantPrefix}`, 400, aspectRatio),
        ...createImageVariantConfig(`${variantPrefix}-2x`, 800, aspectRatio),
        'limit.images': 1,
      })
      .then(response => denormalisedResponseEntities(response))
      .catch(e => rejectWithValue(storableError(e)));
  }
);
