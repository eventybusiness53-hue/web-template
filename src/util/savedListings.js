/**
 * QuickVenue saved venues. A guest's saved listing ids live in their own profile's
 * privateData (only they can read or change it), so the list follows them across devices.
 */

export const SAVED_LISTINGS_KEY = 'savedListingIds';
// Marketplace API listing queries accept at most 100 ids
export const MAX_SAVED_LISTINGS = 100;

/**
 * The listing ids (UUID strings) the current user has saved, newest first.
 *
 * @param {Object} currentUser currentUser entity
 * @returns {Array<string>}
 */
export const getSavedListingIds = currentUser => {
  const ids = currentUser?.attributes?.profile?.privateData?.[SAVED_LISTINGS_KEY];
  return Array.isArray(ids) ? ids.filter(id => typeof id === 'string') : [];
};

/**
 * Add the id to the front of the list, or remove it when already saved.
 * The list is capped at MAX_SAVED_LISTINGS, dropping the oldest.
 *
 * @param {Array<string>} ids
 * @param {string} id
 * @returns {Array<string>}
 */
export const toggleListingId = (ids, id) =>
  ids.includes(id)
    ? ids.filter(x => x !== id)
    : [id, ...ids.filter(x => x !== id)].slice(0, MAX_SAVED_LISTINGS);
