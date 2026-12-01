import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { withOfferMonth } from '../../util/offers';

import { updatedEntities, denormalisedEntities } from '../../util/data';
import { storableError } from '../../util/errors';
import { types as sdkTypes } from '../../util/sdkLoader';

const { Money } = sdkTypes;

// One page of the venue's own listings is enough for a calendar view
const PER_PAGE = 100;

// ================ Selectors ================ //

/**
 * The venue's own listings loaded for the calendar.
 *
 * @param {Object} state the full Redux store
 * @returns {Array<Object>} denormalised ownListing entities
 */
export const getCalendarListings = state => {
  const { ownEntities, listingIds } = state.VenueCalendarPage;
  const resources = listingIds.map(id => ({ id, type: 'ownListing' }));
  return denormalisedEntities(ownEntities, resources, false);
};

// ================ Async Thunks ================ //

export const fetchCalendarListings = createAsyncThunk(
  'app/VenueCalendarPage/fetchCalendarListings',
  (_, { extra: sdk, rejectWithValue }) =>
    sdk.ownListings.query({ perPage: PER_PAGE }).catch(e => rejectWithValue(storableError(e)))
);

const setListingOpen = (sdk, listingId, open) =>
  open
    ? sdk.ownListings.open({ id: listingId }, { expand: true })
    : sdk.ownListings.close({ id: listingId }, { expand: true });

export const toggleOfferOpen = createAsyncThunk(
  'app/VenueCalendarPage/toggleOfferOpen',
  ({ listingId, open }, { extra: sdk, rejectWithValue }) =>
    setListingOpen(sdk, listingId, open).catch(e => rejectWithValue(storableError(e)))
);

/**
 * Create a new draft offer for a date by copying the details of one of the venue's
 * existing listings (title, description, location, listing type, custom fields) and
 * setting the new date and prices. Photos are not copied: the venue adds them in the
 * listing wizard, where the draft is then published.
 *
 * @param {Object} params
 * @param {Object} params.baseListing ownListing entity to copy from
 * @param {string} params.offerDate YYYY-MM-DD
 * @param {number} params.offerPrice whole currency units, e.g. 99
 * @param {number?} params.standardPrice whole currency units, e.g. 135
 * @param {string} params.currency e.g. AUD
 */
export const createOfferDraft = createAsyncThunk(
  'app/VenueCalendarPage/createOfferDraft',
  (params, { extra: sdk, rejectWithValue }) => {
    const { baseListing, offerDate, offerPrice, standardPrice, currency } = params;
    const { title, description, geolocation, publicData = {}, availabilityPlan } =
      baseListing?.attributes || {};

    const newPublicData = { ...publicData, offer_date: offerDate };
    if (Number.isFinite(standardPrice) && standardPrice > 0) {
      newPublicData.standard_price = standardPrice;
    } else {
      delete newPublicData.standard_price;
    }

    const data = {
      title,
      description,
      publicData: withOfferMonth(newPublicData),
      price: new Money(Math.round(offerPrice * 100), currency),
      ...(geolocation ? { geolocation } : {}),
      ...(availabilityPlan ? { availabilityPlan } : {}),
    };

    return sdk.ownListings
      .createDraft(data, { expand: true })
      .then(response => response.data.data)
      .catch(e => rejectWithValue(storableError(e)));
  }
);

// ================ Slice ================ //

const replaceListingAttributes = (state, listing) => {
  const existing = state.ownEntities?.ownListing?.[listing.id.uuid];
  if (existing) {
    existing.attributes = listing.attributes;
  }
};

const venueCalendarPageSlice = createSlice({
  name: 'VenueCalendarPage',
  initialState: {
    ownEntities: {},
    listingIds: [],
    fetchInProgress: false,
    fetchError: null,
    togglingListingId: null,
    toggleError: null,
    createInProgress: false,
    createError: null,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchCalendarListings.pending, state => {
        state.fetchInProgress = true;
        state.fetchError = null;
      })
      .addCase(fetchCalendarListings.fulfilled, (state, action) => {
        const apiResponse = action.payload.data;
        state.ownEntities = updatedEntities({ ...state.ownEntities }, apiResponse);
        state.listingIds = apiResponse.data.map(l => l.id);
        state.fetchInProgress = false;
      })
      .addCase(fetchCalendarListings.rejected, (state, action) => {
        state.fetchInProgress = false;
        state.fetchError = action.payload || null;
      });

    builder
      .addCase(toggleOfferOpen.pending, (state, action) => {
        state.togglingListingId = action.meta.arg.listingId;
        state.toggleError = null;
      })
      .addCase(toggleOfferOpen.fulfilled, (state, action) => {
        replaceListingAttributes(state, action.payload.data.data);
        state.togglingListingId = null;
      })
      .addCase(toggleOfferOpen.rejected, (state, action) => {
        state.togglingListingId = null;
        state.toggleError = action.payload || null;
      });

    builder
      .addCase(createOfferDraft.pending, state => {
        state.createInProgress = true;
        state.createError = null;
      })
      .addCase(createOfferDraft.fulfilled, state => {
        state.createInProgress = false;
      })
      .addCase(createOfferDraft.rejected, (state, action) => {
        state.createInProgress = false;
        state.createError = action.payload || null;
      });
  },
});

export default venueCalendarPageSlice.reducer;

// ================ Load data ================ //

export const loadData = () => dispatch => dispatch(fetchCalendarListings());
