import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';

import { useConfiguration } from '../../../context/configurationContext';
import { todayIsoDate } from '../../../util/offers';

import { fetchUpcomingOffers, pickUpcomingOffers } from './upcomingOffers';

// Every home page section uses the same listings: load them once per page view
let pending = null;
const loadOffers = (dispatch, listingImageConfig) => {
  if (!pending) {
    pending = Promise.resolve(dispatch(fetchUpcomingOffers({ listingImageConfig })))
      .then(action => (Array.isArray(action?.payload) ? action.payload : []))
      .catch(() => [])
      .finally(() => {
        // allow a fresh load on the next visit
        setTimeout(() => {
          pending = null;
        }, 1000);
      });
  }
  return pending;
};

/**
 * Upcoming offers for the home page, soonest first.
 *
 * @param {number} days how far ahead
 * @param {number} max how many
 * @returns {Array<Object>}
 */
export const useUpcomingOffers = (days, max) => {
  const config = useConfiguration();
  const dispatch = useDispatch();
  const [offers, setOffers] = useState([]);
  useEffect(() => {
    let active = true;
    loadOffers(dispatch, config?.layout?.listingImage).then(listings => {
      if (active) setOffers(pickUpcomingOffers(listings, todayIsoDate(), days, max));
    });
    return () => {
      active = false;
    };
  }, []);
  return offers;
};
