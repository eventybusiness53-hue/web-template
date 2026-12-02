import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';

import { FormattedMessage, useIntl } from '../../util/reactIntl';
import { formatMoney } from '../../util/currency';
import { createSlug } from '../../util/urlHelpers';
import { formatOfferDate } from '../../util/offers';
import { NamedLink, PrimaryButton, ResponsiveImage } from '../../components';
import { getTransactionTypeData } from '../CheckoutPage/CheckoutPageTransactionHelpers';
import { localTodayIso } from '../VenueCalendarPage/VenueCalendarPage.helpers';

import { rankSimilarVenues } from './SimilarVenuesEnquiry.helpers';
import { fetchSimilarVenueCandidates, sendSimilarEnquiries } from './SimilarVenuesEnquiry.duck';

import css from './SimilarVenuesEnquiry.module.css';

/**
 * "Ask similar venues too": after a guest sends an enquiry, offer to send the same
 * message and event details to up to three similar venues in one click.
 *
 * @param {Object} props
 * @param {Object} props.listing the listing the guest enquired about
 * @param {Object} props.provider the venue owner
 * @param {Object} props.protectedData the enquiry's protectedData
 * @param {Object} props.config marketplace config
 */
const SimilarVenuesEnquiry = props => {
  const { listing, provider, protectedData, config } = props;
  const intl = useIntl();
  const dispatch = useDispatch();
  const [venues, setVenues] = useState([]);
  const [selected, setSelected] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [result, setResult] = useState(null);

  const listingId = listing?.id?.uuid;
  useEffect(() => {
    if (!listingId) return;
    let active = true;
    dispatch(fetchSimilarVenueCandidates())
      .then(action => {
        if (!active || !Array.isArray(action?.payload)) return;
        const ranked = rankSimilarVenues(
          action.payload,
          { ...listing, author: provider },
          localTodayIso()
        );
        setVenues(ranked);
        setSelected(Object.fromEntries(ranked.map(l => [l.id.uuid, true])));
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [listingId]);

  if (venues.length === 0 || !protectedData?.inquiryMessage) {
    return null;
  }

  const chosen = venues.filter(l => selected[l.id.uuid]);
  const onSend = () => {
    setStatus('sending');
    const { inquiryMessage, quickvenueEnquiry } = protectedData;
    dispatch(
      sendSimilarEnquiries({
        listings: chosen,
        protectedData: { inquiryMessage, ...(quickvenueEnquiry ? { quickvenueEnquiry } : {}) },
        typeDataFor: (listingType, unitType) =>
          getTransactionTypeData(listingType, unitType, config),
      })
    )
      .then(action => {
        setResult(action?.payload || { sent: [], failed: chosen.map(l => l.id.uuid) });
        setStatus('done');
      })
      .catch(() => {
        setResult({ sent: [], failed: chosen.map(l => l.id.uuid) });
        setStatus('done');
      });
  };

  if (status === 'done' && result) {
    const sentIds = new Set(result.sent.map(s => s.listingId));
    return (
      <section className={css.root} aria-live="polite">
        <h2 className={css.heading}>
          <FormattedMessage
            id="SimilarVenuesEnquiry.sentHeading"
            values={{ count: sentIds.size }}
          />
        </h2>
        <ul className={css.list}>
          {result.sent.map(({ listingId: id, transactionId }) => {
            const venue = venues.find(v => v.id.uuid === id);
            return (
              <li key={id} className={css.sentRow}>
                <NamedLink name="OrderDetailsPage" params={{ id: transactionId }}>
                  {venue?.attributes?.title}
                </NamedLink>
              </li>
            );
          })}
        </ul>
        {result.failed.length > 0 ? (
          <p className={css.error} role="alert">
            <FormattedMessage
              id="SimilarVenuesEnquiry.failed"
              values={{ count: result.failed.length }}
            />
          </p>
        ) : null}
      </section>
    );
  }

  return (
    <section className={css.root} aria-labelledby="similar-venues-heading">
      <h2 id="similar-venues-heading" className={css.heading}>
        <FormattedMessage id="SimilarVenuesEnquiry.heading" />
      </h2>
      <p className={css.intro}>
        <FormattedMessage id="SimilarVenuesEnquiry.intro" />
      </p>
      <ul className={css.list}>
        {venues.map(venue => {
          const id = venue.id.uuid;
          const title = venue.attributes?.title;
          const offerDate = formatOfferDate(venue.attributes?.publicData?.offer_date);
          const price = venue.attributes?.price;
          const image = venue.images?.[0];
          return (
            <li key={id} className={css.row}>
              <input
                type="checkbox"
                id={`similar-${id}`}
                className={css.checkbox}
                checked={!!selected[id]}
                onChange={e => setSelected({ ...selected, [id]: e.target.checked })}
              />
              <label htmlFor={`similar-${id}`} className={css.label}>
                <span className={css.thumb}>
                  {image ? (
                    <ResponsiveImage
                      rootClassName={css.thumbImage}
                      alt={title}
                      image={image}
                      variants={['square-small', 'square-small2x']}
                      sizes="56px"
                    />
                  ) : null}
                </span>
                <span className={css.rowMain}>
                  <span className={css.rowTitle}>{title}</span>
                  <span className={css.rowSub}>
                    {offerDate ? <span className={css.dateChip}>{offerDate}</span> : null}
                    {price ? formatMoney(intl, price) : null}
                  </span>
                </span>
              </label>
              <NamedLink
                className={css.viewLink}
                name="ListingPage"
                params={{ id, slug: createSlug(title || '') }}
              >
                <FormattedMessage id="SimilarVenuesEnquiry.view" />
              </NamedLink>
            </li>
          );
        })}
      </ul>
      <PrimaryButton
        type="button"
        className={css.button}
        onClick={onSend}
        inProgress={status === 'sending'}
        disabled={chosen.length === 0 || status === 'sending'}
      >
        <FormattedMessage id="SimilarVenuesEnquiry.send" values={{ count: chosen.length }} />
      </PrimaryButton>
    </section>
  );
};

export default SimilarVenuesEnquiry;
