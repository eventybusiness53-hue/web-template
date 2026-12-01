import React from 'react';

import { FormattedMessage, useIntl } from '../../util/reactIntl';

import css from './GuestRequestPanel.module.css';

/**
 * Shows the event details a guest gave when requesting a quote, so the venue can price it.
 *
 * @param {Object} props
 * @param {{guests?: number, budget?: number, dateFlexible?: boolean}} [props.details]
 * @param {string} [props.offerDate] YYYY-MM-DD offer date of the listing
 * @param {string} props.currency
 */
const GuestRequestPanel = props => {
  const { details, offerDate, currency } = props;
  const intl = useIntl();
  const { guests, budget, dateFlexible } = details || {};
  if (!guests && !budget && dateFlexible == null) {
    return null;
  }
  const money = value =>
    intl.formatNumber(value, { style: 'currency', currency, maximumFractionDigits: 0 });
  const perHead = guests && budget ? money(Math.round(budget / guests)) : null;

  return (
    <section className={css.root} aria-labelledby="guestRequestHeading">
      <h2 id="guestRequestHeading" className={css.heading}>
        <FormattedMessage id="MakeOfferPage.guestRequestHeading" />
      </h2>
      <dl className={css.list}>
        {guests ? (
          <div className={css.item}>
            <dt>
              <FormattedMessage id="MakeOfferPage.guestRequestGuests" />
            </dt>
            <dd>{intl.formatNumber(guests)}</dd>
          </div>
        ) : null}
        {budget ? (
          <div className={css.item}>
            <dt>
              <FormattedMessage id="MakeOfferPage.guestRequestBudget" />
            </dt>
            <dd>{money(budget)}</dd>
          </div>
        ) : null}
        {dateFlexible != null ? (
          <div className={css.item}>
            <dt>
              <FormattedMessage id="MakeOfferPage.guestRequestFlexible" />
            </dt>
            <dd>
              <FormattedMessage
                id="MakeOfferPage.guestRequestFlexibleValue"
                values={{ flexible: dateFlexible ? 'yes' : 'no' }}
              />
            </dd>
          </div>
        ) : null}
      </dl>
      {perHead ? (
        <p className={css.hint}>
          <FormattedMessage id="MakeOfferPage.guestRequestPerHead" values={{ perHead }} />
        </p>
      ) : null}
      {dateFlexible && offerDate ? (
        <p className={css.hint}>
          <FormattedMessage id="MakeOfferPage.guestRequestFlexibleHint" />
        </p>
      ) : null}
    </section>
  );
};

export default GuestRequestPanel;
