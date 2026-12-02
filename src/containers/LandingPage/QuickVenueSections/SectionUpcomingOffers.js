import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import classNames from 'classnames';

import { FormattedMessage } from '../../../util/reactIntl';
import { useConfiguration } from '../../../context/configurationContext';
import { todayIsoDate } from '../../../util/offers';
import { ListingCard, NamedLink } from '../../../components';
import SaveListingButton from '../../SaveListingButton/SaveListingButton';

import { daysUntil, fetchUpcomingOffers, pickUpcomingOffers } from './upcomingOffers';

import css from './SectionUpcomingOffers.module.css';

// Both home page rows use the same listings: load them once per page view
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

const useOffers = (days, max) => {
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

const saveButton = listing => (
  <SaveListingButton listingId={listing.id.uuid} listingTitle={listing.attributes.title} />
);

/**
 * "Last-minute this fortnight": the five soonest offers, each with Today / Tomorrow / In N days.
 * Hidden when there are none.
 */
const SectionUpcomingOffers = props => {
  const { sectionId } = props;
  const offers = useOffers(14, 5);
  const todayIso = todayIsoDate();
  if (offers.length === 0) {
    return null;
  }
  return (
    <section id={sectionId} className={css.root} aria-labelledby={`${sectionId}-title`}>
      <div className={css.header}>
        <div>
          <h2 id={`${sectionId}-title`} className={css.title}>
            <FormattedMessage id="SectionUpcomingOffers.title" />
          </h2>
          <p className={css.subtitle}>
            <FormattedMessage id="SectionUpcomingOffers.subtitle" />
          </p>
        </div>
        <NamedLink name="SearchPage" className={css.seeAll}>
          <FormattedMessage id="SectionUpcomingOffers.seeAll" />
        </NamedLink>
      </div>
      <ul className={css.row}>
        {offers.map(listing => {
          const days = daysUntil(listing.attributes.publicData.offer_date, todayIso);
          return (
            <li key={listing.id.uuid} className={css.item}>
              <span className={classNames(css.countdown, { [css.soon]: days <= 2 })}>
                <FormattedMessage id="SectionUpcomingOffers.daysLeft" values={{ days }} />
              </span>
              <ListingCard
                listing={listing}
                renderSizes="(max-width: 767px) 70vw, 260px"
                showAuthorInfo={false}
                actionSlot={saveButton(listing)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
};

/**
 * "Date offers in Sydney": up to eight upcoming offers in a grid, soonest first.
 * Hidden when there are none.
 */
export const SectionOffersGrid = props => {
  const { sectionId } = props;
  const offers = useOffers(365, 8);
  if (offers.length === 0) {
    return null;
  }
  return (
    <section id={sectionId} className={css.root} aria-labelledby={`${sectionId}-title`}>
      <div className={css.header}>
        <div>
          <h2 id={`${sectionId}-title`} className={css.title}>
            <FormattedMessage id="SectionOffersGrid.title" />
          </h2>
          <p className={css.subtitle}>
            <FormattedMessage id="SectionOffersGrid.subtitle" />
          </p>
        </div>
        <NamedLink name="SearchPage" className={css.seeAll}>
          <FormattedMessage id="SectionOffersGrid.map" />
        </NamedLink>
      </div>
      <ul className={css.grid}>
        {offers.map(listing => (
          <li key={listing.id.uuid}>
            <ListingCard
              listing={listing}
              renderSizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 25vw"
              actionSlot={saveButton(listing)}
            />
          </li>
        ))}
      </ul>
      <div className={css.more}>
        <NamedLink name="SearchPage" className={css.moreButton}>
          <FormattedMessage id="SectionOffersGrid.more" />
        </NamedLink>
      </div>
    </section>
  );
};

export default SectionUpcomingOffers;
