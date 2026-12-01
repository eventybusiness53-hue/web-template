import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';

import { FormattedMessage } from '../../../util/reactIntl';
import { useConfiguration } from '../../../context/configurationContext';
import { todayIsoDate } from '../../../util/offers';
import { ListingCard, NamedLink } from '../../../components';
import SaveListingButton from '../../SaveListingButton/SaveListingButton';

import { daysUntil, fetchUpcomingOffers, pickUpcomingOffers } from './upcomingOffers';

import css from './SectionUpcomingOffers.module.css';

/**
 * "Last-minute offers": a scrolling row of date offers in the next three weeks, soonest
 * first, each with how many days are left. Hidden when there are none.
 */
const SectionUpcomingOffers = props => {
  const { sectionId } = props;
  const config = useConfiguration();
  const dispatch = useDispatch();
  const [offers, setOffers] = useState([]);
  const todayIso = todayIsoDate();

  useEffect(() => {
    let active = true;
    Promise.resolve(
      dispatch(fetchUpcomingOffers({ listingImageConfig: config?.layout?.listingImage }))
    )
      .then(action => {
        if (active && Array.isArray(action?.payload)) {
          setOffers(pickUpcomingOffers(action.payload, todayIsoDate()));
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  if (offers.length === 0) {
    return null;
  }

  return (
    <section id={sectionId} className={css.root} aria-labelledby={`${sectionId}-title`}>
      <div className={css.inner}>
        <div className={css.header}>
          <div>
            <p className={css.eyebrow}>
              <span className={css.pulse} aria-hidden="true" />
              <FormattedMessage id="SectionUpcomingOffers.eyebrow" />
            </p>
            <h2 id={`${sectionId}-title`} className={css.title}>
              <FormattedMessage id="SectionUpcomingOffers.title" />
            </h2>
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
                <span className={days <= 3 ? `${css.countdown} ${css.soon}` : css.countdown}>
                  <FormattedMessage id="SectionUpcomingOffers.daysLeft" values={{ days }} />
                </span>
                <ListingCard
                  listing={listing}
                  renderSizes="(max-width: 767px) 80vw, 320px"
                  showAuthorInfo={false}
                  actionSlot={
                    <SaveListingButton
                      listingId={listing.id.uuid}
                      listingTitle={listing.attributes.title}
                    />
                  }
                />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default SectionUpcomingOffers;
