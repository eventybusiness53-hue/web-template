import React from 'react';

import { FormattedMessage, useIntl } from '../../util/reactIntl';
import { formatMoney } from '../../util/currency';
import { createSlug } from '../../util/urlHelpers';
import { formatWholeDollars, getOfferDetails, isOfferExpired } from '../../util/offers';
import { getReplyTime, replyTimeBucket } from '../../util/replyTime';
import { NamedLink, ResponsiveImage } from '../../components';

import css from './CompareTable.module.css';

/**
 * Index of the best value per row, so it can be highlighted: lowest price, highest saving,
 * fastest reply. Null when fewer than two venues have a value.
 *
 * @param {Array<number|null>} values
 * @param {'min'|'max'} best
 * @returns {number|null}
 */
export const bestIndex = (values, best) => {
  const valid = values.map((v, i) => [v, i]).filter(([v]) => Number.isFinite(v));
  if (valid.length < 2) return null;
  const sorted = valid.sort((a, b) => (best === 'min' ? a[0] - b[0] : b[0] - a[0]));
  return sorted[0][0] === sorted[1][0] ? null : sorted[0][1];
};

/**
 * Saved venues side by side: one column per venue.
 *
 * @param {Object} props
 * @param {Array<Object>} props.listings denormalised listings (with author and images)
 * @param {string} props.currency
 */
const CompareTable = props => {
  const { listings, currency } = props;
  const intl = useIntl();

  const columns = listings.map(listing => {
    const { title, price, publicData } = listing.attributes || {};
    const offer = getOfferDetails(listing);
    const expired = isOfferExpired(listing);
    const reply = getReplyTime(listing.author);
    return {
      listing,
      title,
      image: listing.images?.[0],
      offerDate: !expired ? offer.offerDate : null,
      expired,
      price,
      priceAmount: price?.amount != null ? price.amount / 100 : null,
      usual: Number(publicData?.standard_price) || null,
      saving: !expired && offer.savingPercent ? offer.savingPercent : null,
      replyHours: reply ? reply.hours : null,
    };
  });

  const best = {
    price: bestIndex(columns.map(c => c.priceAmount), 'min'),
    saving: bestIndex(columns.map(c => c.saving), 'max'),
    reply: bestIndex(columns.map(c => c.replyHours), 'min'),
  };
  const dash = <span className={css.none}>–</span>;
  const cell = (key, i, content) => (
    <td key={i} className={best[key] === i ? css.best : undefined}>
      {content}
      {best[key] === i ? (
        <span className={css.bestTag}>
          <FormattedMessage id={`SavedListingsPage.compareBest.${key}`} />
        </span>
      ) : null}
    </td>
  );

  return (
    <div
      className={css.scroller}
      tabIndex={0}
      role="region"
      aria-label={intl.formatMessage({ id: 'SavedListingsPage.compareLabel' })}
    >
      <table className={css.table}>
        <thead>
          <tr>
            <td className={css.corner} />
            {columns.map(c => (
              <th key={c.listing.id.uuid} scope="col" className={css.venueHead}>
                <NamedLink
                  name="ListingPage"
                  params={{ id: c.listing.id.uuid, slug: createSlug(c.title || '') }}
                  className={css.venueLink}
                >
                  <span className={css.thumb}>
                    {c.image ? (
                      <ResponsiveImage
                        rootClassName={css.thumbImage}
                        alt=""
                        image={c.image}
                        variants={Object.keys(c.image.attributes?.variants || {})}
                        sizes="200px"
                      />
                    ) : null}
                  </span>
                  <span className={css.venueTitle}>{c.title}</span>
                </NamedLink>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">
              <FormattedMessage id="SavedListingsPage.compareDate" />
            </th>
            {columns.map((c, i) => (
              <td key={i}>
                {c.offerDate ? (
                  <span className={css.dateChip}>{c.offerDate}</span>
                ) : c.expired ? (
                  <span className={css.none}>
                    <FormattedMessage id="SavedListingsPage.offerEnded" />
                  </span>
                ) : (
                  dash
                )}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row">
              <FormattedMessage id="SavedListingsPage.comparePrice" />
            </th>
            {columns.map((c, i) =>
              cell('price', i, c.price ? <strong>{formatMoney(intl, c.price)}</strong> : dash)
            )}
          </tr>
          <tr>
            <th scope="row">
              <FormattedMessage id="SavedListingsPage.compareUsual" />
            </th>
            {columns.map((c, i) => (
              <td key={i}>{c.usual ? <s>{formatWholeDollars(c.usual, currency)}</s> : dash}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">
              <FormattedMessage id="SavedListingsPage.compareSaving" />
            </th>
            {columns.map((c, i) =>
              cell(
                'saving',
                i,
                c.saving ? (
                  <span className={css.saving}>
                    <FormattedMessage id="OrderPanel.offerSaving" values={{ percent: c.saving }} />
                  </span>
                ) : (
                  dash
                )
              )
            )}
          </tr>
          <tr>
            <th scope="row">
              <FormattedMessage id="SavedListingsPage.compareReply" />
            </th>
            {columns.map((c, i) =>
              cell(
                'reply',
                i,
                c.replyHours != null ? (
                  <FormattedMessage
                    id="VenueDashboardPage.statReplyValue"
                    values={{ bucket: replyTimeBucket(c.replyHours) }}
                  />
                ) : (
                  dash
                )
              )
            )}
          </tr>
          <tr>
            <td className={css.corner} />
            {columns.map((c, i) => (
              <td key={i}>
                <NamedLink
                  name="ListingPage"
                  params={{ id: c.listing.id.uuid, slug: createSlug(c.title || '') }}
                  className={css.enquire}
                >
                  <FormattedMessage id="SavedListingsPage.compareEnquire" />
                </NamedLink>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default CompareTable;
