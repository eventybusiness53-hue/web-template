import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import { storableError } from '../../util/errors';
import { getSupportedProcessesInfo } from '../../transactions/transaction';
import { addMarketplaceEntities } from '../../ducks/marketplaceData.duck';

// ================ Async Thunks ================ //

/**
 * Load the guest's enquiries and bookings (transactions where they are the customer),
 * with each venue listing and its first photo.
 */
export const fetchMyEvents = createAsyncThunk(
  'app/MyEventsPage/fetchMyEvents',
  async (_, { extra: sdk, dispatch, rejectWithValue }) => {
    try {
      const response = await sdk.transactions.query({
        only: 'order',
        processNames: getSupportedProcessesInfo().map(p => p.name),
        include: ['listing', 'listing.images', 'provider'],
        'fields.transaction': ['processName', 'lastTransition', 'lastTransitionedAt', 'createdAt'],
        'fields.listing': ['title', 'price', 'publicData.offer_date', 'publicData.standard_price'],
        'fields.user': ['profile.displayName', 'profile.abbreviatedName'],
        'fields.image': ['variants.square-small', 'variants.square-small2x'],
        'limit.images': 1,
        perPage: 100,
      });
      dispatch(addMarketplaceEntities(response));
      return response.data.data.map(tx => tx.id);
    } catch (e) {
      return rejectWithValue(storableError(e));
    }
  }
);

// ================ Slice ================ //

const myEventsPageSlice = createSlice({
  name: 'MyEventsPage',
  initialState: {
    transactionRefs: [],
    fetchInProgress: false,
    fetchError: null,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchMyEvents.pending, state => {
        state.fetchInProgress = true;
        state.fetchError = null;
      })
      .addCase(fetchMyEvents.fulfilled, (state, action) => {
        state.transactionRefs = action.payload.map(id => ({ id, type: 'transaction' }));
        state.fetchInProgress = false;
      })
      .addCase(fetchMyEvents.rejected, (state, action) => {
        state.fetchInProgress = false;
        state.fetchError = action.payload || null;
      });
  },
});

export default myEventsPageSlice.reducer;

// ================ Load data ================ //

export const loadData = () => dispatch => dispatch(fetchMyEvents());
