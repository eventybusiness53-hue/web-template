import { getSavedListingIds, MAX_SAVED_LISTINGS, toggleListingId } from './savedListings';

describe('savedListings', () => {
  it('reads saved ids from private data, ignoring bad values', () => {
    const user = { attributes: { profile: { privateData: { savedListingIds: ['a', 2, 'b'] } } } };
    expect(getSavedListingIds(user)).toEqual(['a', 'b']);
    expect(getSavedListingIds(null)).toEqual([]);
  });

  it('adds to the front, removes when saved again, and caps the list', () => {
    expect(toggleListingId(['a'], 'b')).toEqual(['b', 'a']);
    expect(toggleListingId(['b', 'a'], 'b')).toEqual(['a']);
    const full = Array.from({ length: MAX_SAVED_LISTINGS }, (_, i) => `id${i}`);
    const result = toggleListingId(full, 'new');
    expect(result).toHaveLength(MAX_SAVED_LISTINGS);
    expect(result[0]).toBe('new');
    expect(result).not.toContain(`id${MAX_SAVED_LISTINGS - 1}`);
  });
});
