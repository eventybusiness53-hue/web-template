import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import { updatedEntities, denormalisedEntities } from '../../util/data';
import { storableError } from '../../util/errors';
import { getSupportedProcessesInfo } from '../../transactions/transaction';
import { addMarketplaceEntities } from '../../ducks/marketplaceData.duck';

// Enough recent enquiries to find the ones waiting for a reply
const RECENT_ENQUIRIES = 25;
const OWN_LISTINGS = 100;

// ================ Selectors ================ //

/**
 * The venue's own listings loaded for the dashboard.
 *
 * @param {Object} state the full Redux store
 * @returns {Array<Object>} denormalised ownListing entities
 */
export const getDashboardListings = state => {
  const { ownEntities, listingIds } = state.VenueDashboardPage;
  const resources = listingIds.map(id => ({ id, type: 'ownListing' }));
  return denormalisedEntities(ownEntities, resources, false);
};

// ================ Async Thunks ================ //

const fetchOwnListings = sdk => sdk.ownListings.query({ perPage: OWN_LISTINGS });

const fetchRecentEnquiries = (sdk, dispatch) =>
  sdk.transactions
    .query({
      only: 'sale',
      processNames: getSupportedProcessesInfo().map(p => p.name),
      include: ['listing', 'customer', 'customer.profileImage', 'provider'],
      'fields.transaction': [
        'processName',
        'lastTransition',
        'lastTransitionedAt',
        'transitions',
        'lineItems',
      ],
      'fields.listing': [
        'title',
        'publicData.listingType',
        'publicData.transactionProcessAlias',
        'publicData.unitType',
        'publicData.offer_date',
      ],
      'fields.user': ['profile.displayName', 'profile.abbreviatedName', 'deleted', 'banned'],
      'fields.image': ['variants.square-small', 'variants.square-small2x'],
      perPage: RECENT_ENQUIRIES,
    })
    .then(response => {
      dispatch(addMarketplaceEntities(response));
      return response;
    });

/**
 * Load the venue's listings and its most recent enquiries in parallel.
 * The two are independent: if one fails, the other still shows.
 */
export const fetchDashboardData = createAsyncThunk(
  'app/VenueDashboardPage/fetchDashboardData',
  (_, { extra: sdk, dispatch }) =>
    Promise.allSettled([fetchOwnListings(sdk), fetchRecentEnquiries(sdk, dispatch)]).then(
      ([listingsResult, enquiriesResult]) => ({
        listings:
          listingsResult.status === 'fulfilled'
            ? { data: listingsResult.value.data }
            : { error: storableError(listingsResult.reason) },
        enquiries:
          enquiriesResult.status === 'fulfilled'
            ? { ids: enquiriesResult.value.data.data.map(tx => tx.id) }
            : { error: storableError(enquiriesResult.reason) },
      })
    )
);

/**
 * Close the given listings one after another (their offer dates have passed), then
 * reload the dashboard so the counts are fresh.
 *
 * @param {Array<Object>} listingIds UUID objects
 */
export const closePastOffers = createAsyncThunk(
  'app/VenueDashboardPage/closePastOffers',
  async (listingIds, { extra: sdk, dispatch, rejectWithValue }) => {
    try {
      for (const id of listingIds) {
        // Sequential on purpose: keeps well under API rate limits for venues with many offers
        // eslint-disable-next-line no-await-in-loop
        await sdk.ownListings.close({ id });
      }
      await dispatch(fetchDashboardData());
      return listingIds.length;
    } catch (e) {
      return rejectWithValue(storableError(e));
    }
  }
);

// ================ Slice ================ //

const venueDashboardPageSlice = createSlice({
  name: 'VenueDashboardPage',
  initialState: {
    ownEntities: {},
    listingIds: [],
    transactionIds: [],
    fetchInProgress: false,
    listingsError: null,
    enquiriesError: null,
    closeInProgress: false,
    closeError: null,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchDashboardData.pending, state => {
        state.fetchInProgress = true;
        state.listingsError = null;
        state.enquiriesError = null;
      })
      .addCase(fetchDashboardData.fulfilled, (state, action) => {
        const { listings, enquiries } = action.payload;
        if (listings.data) {
          state.ownEntities = updatedEntities({ ...state.ownEntities }, listings.data);
          state.listingIds = listings.data.data.map(l => l.id);
        } else {
          state.listingsError = listings.error;
        }
        if (enquiries.ids) {
          state.transactionIds = enquiries.ids;
        } else {
          state.enquiriesError = enquiries.error;
        }
        state.fetchInProgress = false;
      });
    builder
      .addCase(closePastOffers.pending, state => {
        state.closeInProgress = true;
        state.closeError = null;
      })
      .addCase(closePastOffers.fulfilled, state => {
        state.closeInProgress = false;
      })
      .addCase(closePastOffers.rejected, (state, action) => {
        state.closeInProgress = false;
        state.closeError = action.payload || null;
      });
  },
});

export default venueDashboardPageSlice.reducer;

// ================ Load data ================ //

export const loadData = () => dispatch => dispatch(fetchDashboardData());
