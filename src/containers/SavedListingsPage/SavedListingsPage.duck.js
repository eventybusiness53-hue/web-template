import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import { storableError } from '../../util/errors';
import { createImageVariantConfig } from '../../util/sdkLoader';
import { getSavedListingIds } from '../../util/savedListings';
import { addMarketplaceEntities } from '../../ducks/marketplaceData.duck';
import { fetchCurrentUser } from '../../ducks/user.duck';

// ================ Async Thunks ================ //

/**
 * Load the venues the current user has saved. Saved ids live in the user's privateData,
 * so the current user is fetched first. Only published listings come back: a saved venue
 * that has closed simply drops out of the list.
 */
export const fetchSavedListings = createAsyncThunk(
  'app/SavedListingsPage/fetchSavedListings',
  async (config, { extra: sdk, dispatch, getState, rejectWithValue }) => {
    try {
      await dispatch(fetchCurrentUser());
      const savedIds = getSavedListingIds(getState().user.currentUser);
      if (savedIds.length === 0) {
        return { ids: [], savedCount: 0 };
      }
      const { aspectWidth = 1, aspectHeight = 1, variantPrefix = 'listing-card' } =
        config?.layout?.listingImage || {};
      const aspectRatio = aspectHeight / aspectWidth;

      const response = await sdk.listings.query({
        ids: savedIds,
        include: ['author', 'images'],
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
        ],
        'fields.user': ['profile.displayName', 'profile.abbreviatedName', 'profile.publicData'],
        'fields.image': [`variants.${variantPrefix}`, `variants.${variantPrefix}-2x`],
        ...createImageVariantConfig(`${variantPrefix}`, 400, aspectRatio),
        ...createImageVariantConfig(`${variantPrefix}-2x`, 800, aspectRatio),
        'limit.images': 1,
        perPage: savedIds.length,
      });
      dispatch(addMarketplaceEntities(response));

      // Keep the guest's own order (most recently saved first)
      const returned = new Set(response.data.data.map(l => l.id.uuid));
      const byUuid = Object.fromEntries(response.data.data.map(l => [l.id.uuid, l.id]));
      const ids = savedIds.filter(id => returned.has(id)).map(id => byUuid[id]);
      return { ids, savedCount: savedIds.length };
    } catch (e) {
      return rejectWithValue(storableError(e));
    }
  }
);

// ================ Slice ================ //

const savedListingsPageSlice = createSlice({
  name: 'SavedListingsPage',
  initialState: {
    listingIds: [],
    savedCount: 0,
    fetchInProgress: false,
    fetchError: null,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchSavedListings.pending, state => {
        state.fetchInProgress = true;
        state.fetchError = null;
      })
      .addCase(fetchSavedListings.fulfilled, (state, action) => {
        state.listingIds = action.payload.ids;
        state.savedCount = action.payload.savedCount;
        state.fetchInProgress = false;
      })
      .addCase(fetchSavedListings.rejected, (state, action) => {
        state.fetchInProgress = false;
        state.fetchError = action.payload || null;
      });
  },
});

export default savedListingsPageSlice.reducer;

// ================ Load data ================ //

export const loadData = (params, search, config) => dispatch =>
  dispatch(fetchSavedListings(config));
