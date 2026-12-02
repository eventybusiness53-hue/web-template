import { createAsyncThunk } from '@reduxjs/toolkit';

import { denormalisedResponseEntities } from '../util/data';
import { storableError } from '../util/errors';
import { QUICK_REPLIES_KEY } from '../util/quickReplies';

import { setCurrentUser } from './user.duck';

/**
 * Save the venue's quick replies to its privateData; the updated user replaces
 * state.user.currentUser.
 *
 * @param {Array<{id: string, text: string}>} replies the full new list
 */
export const updateQuickReplies = createAsyncThunk(
  'quickReplies/update',
  (replies, { dispatch, rejectWithValue, extra: sdk }) =>
    sdk.currentUser
      .updateProfile(
        { privateData: { [QUICK_REPLIES_KEY]: replies } },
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
        return replies;
      })
      .catch(e => rejectWithValue(storableError(e)))
);
