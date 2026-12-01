import React from 'react';

import { FormattedMessage, useIntl } from '../../util/reactIntl';
import { formatMoney } from '../../util/currency';
import { getOfferDetails, formatWholeDollars, isOfferExpired } from '../../util/offers';

import css from './SectionOfferMaybe.module.css';

/**
 * QuickVenue date-offer summary shown under the venue title on the listing page:
 * the offer date, the usual price struck out, the offer price, the saving and an
 * "enquire first" reassurance. Renders nothing if the listing has no offer date
 * and no saving (e.g. a plain venue profile with price on request).
 *
 * @component
 * @param {Object} props
 * @param {Object} props.listing API entity
 * @returns {JSX.Element|null}
 */
const SectionOfferMaybe = props => {
  const { listing } = props;
  const intl = useIntl();
  const { offerDate, standardPrice, savingPercent } = getOfferDetails(listing);
  const price = listing?.attributes?.price;

  if (!offerDate && !savingPercent) {
    return null;
  }

  if (isOfferExpired(listing)) {
    return (
      <section className={css.rootExpired} aria-labelledby="offer-heading">
        <h2 id="offer-heading" className={css.label}>
          <FormattedMessage id="SectionOfferMaybe.expiredTitle" />
        </h2>
        <p className={css.note}>
          <FormattedMessage id="SectionOfferMaybe.expiredNote" values={{ date: offerDate }} />
        </p>
      </section>
    );
  }

  const currency = price?.currency || 'AUD';
  const offerPrice = price ? formatMoney(intl, price) : null;

  return (
    <section className={css.root} aria-labelledby="offer-heading">
      <div className={css.header}>
        <h2 id="offer-heading" className={css.label}>
          <FormattedMessage id="SectionOfferMaybe.title" />
        </h2>
        {savingPercent ? (
          <span className={css.saving}>
            <FormattedMessage id="SectionOfferMaybe.save" values={{ percent: savingPercent }} />
          </span>
        ) : null}
      </div>

      <div className={css.body}>
        {offerDate ? <p className={css.date}>{offerDate}</p> : null}
        {offerPrice ? (
          <p className={css.prices}>
            {standardPrice ? (
              <span className={css.standardPrice}>
                <span className={css.visuallyHidden}>
                  <FormattedMessage id="SectionOfferMaybe.usualPrice" />
                </span>
                {formatWholeDollars(standardPrice, currency)}
              </span>
            ) : null}
            <span className={css.offerPrice}>{offerPrice}</span>
          </p>
        ) : null}
      </div>

      <p className={css.note}>
        <FormattedMessage id="SectionOfferMaybe.note" />
      </p>
    </section>
  );
};

export default SectionOfferMaybe;
