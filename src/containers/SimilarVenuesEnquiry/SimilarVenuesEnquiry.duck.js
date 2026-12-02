import { createAsyncThunk } from '@reduxjs/toolkit';

import { denormalisedResponseEntities } from '../../util/data';
import { createImageVariantConfig } from '../../util/sdkLoader';
import { storableError } from '../../util/errors';
import { INQUIRY_PROCESS_NAME, getProcess } from '../../transactions/transaction';

const CANDIDATES = 48;

/**
 * Load candidate venues for "Ask similar venues too". No reducer: the component keeps
 * the result in its own state.
 */
export const fetchSimilarVenueCandidates = createAsyncThunk(
  'app/SimilarVenuesEnquiry/fetchCandidates',
  (params, { extra: sdk, rejectWithValue }) => {
    const { aspectWidth = 1, aspectHeight = 1, variantPrefix = 'listing-card' } =
      params?.listingImageConfig || {};
    const aspectRatio = aspectHeight / aspectWidth;
    return sdk.listings
      .query({
        perPage: CANDIDATES,
        include: ['author', 'images'],
        'fields.listing': [
          'title',
          'price',
          'publicData.offer_date',
          'publicData.standard_price',
          'publicData.transactionProcessAlias',
          'publicData.listingType',
          'publicData.unitType',
        ],
        'fields.user': ['profile.displayName'],
        'fields.image': [
          'variants.square-small',
          'variants.square-small2x',
          `variants.${variantPrefix}`,
          `variants.${variantPrefix}-2x`,
        ],
        ...createImageVariantConfig(`${variantPrefix}`, 400, aspectRatio),
        ...createImageVariantConfig(`${variantPrefix}-2x`, 800, aspectRatio),
        'limit.images': 1,
      })
      .then(response => denormalisedResponseEntities(response))
      .catch(e => rejectWithValue(storableError(e)));
  }
);

/**
 * Send the guest's enquiry (same message and event details) to each listing, one by one.
 * Resolves with the ids that succeeded and failed, so a partial failure can be shown.
 *
 * @param {Object} params
 * @param {Array<Object>} params.listings denormalised listings
 * @param {Object} params.protectedData { inquiryMessage, quickvenueEnquiry? }
 * @param {Function} params.typeDataFor listing => transaction type data (unitType etc.)
 */
export const sendSimilarEnquiries = createAsyncThunk(
  'app/SimilarVenuesEnquiry/send',
  async ({ listings, protectedData, typeDataFor }, { extra: sdk }) => {
    const transition = getProcess(INQUIRY_PROCESS_NAME).transitions.INQUIRE_WITHOUT_PAYMENT;
    const sent = [];
    const failed = [];
    for (const listing of listings) {
      const { transactionProcessAlias, listingType, unitType } =
        listing.attributes?.publicData || {};
      try {
        // Sequential on purpose: at most a few requests, kept well under rate limits
        // eslint-disable-next-line no-await-in-loop
        const response = await sdk.transactions.initiate({
          transition,
          processAlias: transactionProcessAlias,
          params: {
            listingId: listing.id,
            protectedData: { ...protectedData, ...typeDataFor(listingType, unitType) },
          },
        });
        sent.push({ listingId: listing.id.uuid, transactionId: response.data.data.id.uuid });
      } catch (e) {
        failed.push(listing.id.uuid);
      }
    }
    return { sent, failed };
  }
);
