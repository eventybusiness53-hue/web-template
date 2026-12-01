import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import { denormalisedResponseEntities } from '../util/data';
import { storableError } from '../util/errors';
import { getSavedListingIds, SAVED_LISTINGS_KEY, toggleListingId } from '../util/savedListings';

import { setCurrentUser } from './user.duck';

// ================ Async Thunks ================ //

/**
 * Save or unsave a listing for the logged-in user. The list is stored in the user's
 * privateData; the updated user replaces state.user.currentUser.
 *
 * @param {string} listingUuid
 */
export const toggleSavedListing = createAsyncThunk(
  'savedListings/toggleSavedListing',
  (listingUuid, { getState, dispatch, rejectWithValue, extra: sdk }) => {
    const currentUser = getState().user.currentUser;
    const ids = toggleListingId(getSavedListingIds(currentUser), listingUuid);

    return sdk.currentUser
      .updateProfile(
        { privateData: { [SAVED_LISTINGS_KEY]: ids } },
        {
          expand: true,
          include: ['profileImage'],
          'fields.image': ['variants.square-small', 'variants.square-small2x'],
        }
      )
      .then(response => {
        const entities = denormalisedResponseEntities(response);
        if (entities.length === 1) {
          dispatch(setCurrentUser(entities[0]));
        }
        return ids;
      })
      .catch(e => rejectWithValue(storableError(e)));
  }
);

// ================ Slice ================ //

const savedListingsSlice = createSlice({
  name: 'savedListings',
  initialState: {
    togglingIds: [],
    toggleError: null,
  },
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(toggleSavedListing.pending, (state, action) => {
        state.togglingIds = [...state.togglingIds, action.meta.arg];
        state.toggleError = null;
      })
      .addCase(toggleSavedListing.fulfilled, (state, action) => {
        state.togglingIds = state.togglingIds.filter(id => id !== action.meta.arg);
      })
      .addCase(toggleSavedListing.rejected, (state, action) => {
        state.togglingIds = state.togglingIds.filter(id => id !== action.meta.arg);
        state.toggleError = action.payload || null;
      });
  },
});

export default savedListingsSlice.reducer;
