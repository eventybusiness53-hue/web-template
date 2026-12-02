// QuickVenue: the guest count typed into the home page search is remembered for this visit,
// so the enquiry form can start with it.
const KEY = 'quickvenue.searchGuests';

export const saveSearchGuests = value => {
  try {
    const n = Number(value);
    if (n > 0) window.sessionStorage.setItem(KEY, String(Math.round(n)));
  } catch (e) {
    // storage unavailable: nothing to remember
  }
};

export const readSearchGuests = () => {
  try {
    if (typeof window === 'undefined') return undefined;
    const n = Number(window.sessionStorage.getItem(KEY));
    return n > 0 ? n : undefined;
  } catch (e) {
    return undefined;
  }
};
