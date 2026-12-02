import React from 'react';
import classNames from 'classnames';

import { FormattedMessage } from '../../../util/reactIntl';
import { todayIsoDate } from '../../../util/offers';
import { ListingCard, NamedLink } from '../../../components';
import SaveListingButton from '../../SaveListingButton/SaveListingButton';

import { daysUntil } from './upcomingOffers';
import { useUpcomingOffers } from './useUpcomingOffers';

import css from './SectionUpcomingOffers.module.css';

const saveButton = listing => (
  <SaveListingButton listingId={listing.id.uuid} listingTitle={listing.attributes.title} />
);

/**
 * "Last-minute this fortnight": the five soonest offers in portrait cards, each tagged
 * Today / Tomorrow / In N days. Hidden when there are none.
 */
const SectionUpcomingOffers = props => {
  const { sectionId } = props;
  const offers = useUpcomingOffers(14, 5);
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
              <ListingCard
                listing={listing}
                renderSizes="(max-width: 767px) 70vw, 260px"
                showAuthorInfo={false}
                imageAspect={{ width: 4, height: 5 }}
                photoTag={
                  <span className={classNames(css.when, { [css.hot]: days <= 2 })}>
                    <FormattedMessage id="SectionUpcomingOffers.daysLeft" values={{ days }} />
                  </span>
                }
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
  const offers = useUpcomingOffers(365, 8);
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
              imageAspect={{ width: 20, height: 19 }}
              showReplyTime
              showCapacity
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
