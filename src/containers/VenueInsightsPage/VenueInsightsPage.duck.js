import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import { updatedEntities, denormalisedEntities } from '../../util/data';
import { storableError } from '../../util/errors';
import { getSupportedProcessesInfo } from '../../transactions/transaction';
import { addMarketplaceEntities } from '../../ducks/marketplaceData.duck';

// The most recent enquiries are enough for six months of insights for most venues
const ENQUIRIES = 100;
const OWN_LISTINGS = 100;

// ================ Selectors ================ //

export const getInsightsListings = state => {
  const { ownEntities, listingIds } = state.VenueInsightsPage;
  const resources = listingIds.map(id => ({ id, type: 'ownListing' }));
  return denormalisedEntities(ownEntities, resources, false);
};

// ================ Async Thunks ================ //

const fetchEnquiries = (sdk, dispatch) =>
  sdk.transactions
    .query({
      only: 'sale',
      processNames: getSupportedProcessesInfo().map(p => p.name),
      include: ['listing'],
      'fields.transaction': ['createdAt', 'lastTransition', 'processName', 'protectedData'],
      'fields.listing': ['title'],
      perPage: ENQUIRIES,
    })
    .then(response => {
      dispatch(addMarketplaceEntities(response));
      return response;
    });

/**
 * Load the venue's listings and recent enquiries in parallel; either may fail alone.
 */
export const fetchInsightsData = createAsyncThunk(
  'app/VenueInsightsPage/fetchInsightsData',
  (_, { extra: sdk, dispatch }) =>
    Promise.allSettled([
      sdk.ownListings.query({ perPage: OWN_LISTINGS }),
      fetchEnquiries(sdk, dispatch),
    ]).then(([listingsResult, enquiriesResult]) => ({
      listings:
        listingsResult.status === 'fulfilled'
          ? { data: listingsResult.value.data }
          : { error: storableError(listingsResult.reason) },
      enquiries:
        enquiriesResult.status === 'fulfilled'
          ? {
              ids: enquiriesResult.value.data.data.map(t => t.id),
              total: enquiriesResult.value.data.meta?.totalItems,
            }
          : { error: storableError(enquiriesResult.reason) },
    }))
);

// ================ Slice ================ //

const venueInsightsPageSlice = createSlice({
  name: 'VenueInsightsPage',
  initialState: {
    ownEntities: {},
    listingIds: [],
    transactionIds: [],
    totalEnquiries: null,
    fetchInProgress: false,
    listingsError: null,
    enquiriesError: null,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchInsightsData.pending, state => {
        state.fetchInProgress = true;
        state.listingsError = null;
        state.enquiriesError = null;
      })
      .addCase(fetchInsightsData.fulfilled, (state, action) => {
        const { listings, enquiries } = action.payload;
        if (listings.data) {
          state.ownEntities = updatedEntities({ ...state.ownEntities }, listings.data);
          state.listingIds = listings.data.data.map(l => l.id);
        } else {
          state.listingsError = listings.error;
        }
        if (enquiries.ids) {
          state.transactionIds = enquiries.ids;
          state.totalEnquiries = enquiries.total ?? enquiries.ids.length;
        } else {
          state.enquiriesError = enquiries.error;
        }
        state.fetchInProgress = false;
      });
  },
});

export default venueInsightsPageSlice.reducer;

// ================ Load data ================ //

export const loadData = () => dispatch => dispatch(fetchInsightsData());
