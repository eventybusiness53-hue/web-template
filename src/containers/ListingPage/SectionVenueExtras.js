import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import classNames from 'classnames';

import { FormattedMessage, useIntl } from '../../util/reactIntl';
import { createSlug } from '../../util/urlHelpers';
import { useConfiguration } from '../../context/configurationContext';
import { getOfferDetails, todayIsoDate } from '../../util/offers';
import { getReplyTime, replyTimeBucket } from '../../util/replyTime';
import { Avatar, ListingCard, NamedLink } from '../../components';
import SaveListingButton from '../SaveListingButton/SaveListingButton';
import { fetchSimilarVenueCandidates } from '../SimilarVenuesEnquiry/SimilarVenuesEnquiry.duck';
import { rankSimilarVenues } from '../SimilarVenuesEnquiry/SimilarVenuesEnquiry.helpers';

import { calendarMonths, fetchVenueOfferDates, monthDays, offersByDate } from './venueExtras';

import css from './SectionVenueExtras.module.css';

const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];

/**
 * "Hosted by …" with the venue owner's avatar and reply time.
 */
export const SectionHostRow = props => {
  const { listing } = props;
  const author = listing?.author;
  if (!author?.id) return null;
  const name = author.attributes?.profile?.displayName;
  const reply = getReplyTime(author);
  const bucket = reply ? replyTimeBucket(reply.hours) : null;
  return (
    <div className={css.hostRow}>
      <Avatar className={css.hostAvatar} user={author} disableProfileLink />
      <div>
        <div className={css.hostName}>
          <FormattedMessage id="SectionHostRow.hostedBy" values={{ name }} />
        </div>
        <div className={css.hostMeta}>
          {bucket ? (
            <FormattedMessage id="ReplyTimeBadge.text" values={{ bucket }} />
          ) : (
            <FormattedMessage id="SectionHostRow.enquireFirst" />
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * "Dates on offer": a two-month calendar of this venue owner's offer dates, each linking to
 * its listing, with the current listing's date selected. Hidden when there is only the
 * current date (or none).
 */
export const SectionOfferCalendar = props => {
  const { listing } = props;
  const intl = useIntl();
  const dispatch = useDispatch();
  const [byDate, setByDate] = useState({});
  const authorId = listing?.author?.id;
  const listingId = listing?.id?.uuid;
  const todayIso = todayIsoDate();
  const selectedIso = listing?.attributes?.publicData?.offer_date;

  useEffect(() => {
    if (!authorId) return;
    let active = true;
    Promise.resolve(dispatch(fetchVenueOfferDates({ authorId })))
      .then(action => {
        if (active && Array.isArray(action?.payload)) {
          setByDate(offersByDate(action.payload, todayIsoDate()));
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [authorId?.uuid]);

  const otherDates = Object.keys(byDate).filter(iso => byDate[iso].id.uuid !== listingId);
  if (otherDates.length === 0) {
    return null;
  }

  const months = calendarMonths(selectedIso, todayIso);
  const weekdayLabel = i =>
    intl.formatDate(new Date(Date.UTC(2024, 0, 1 + i)), { weekday: 'short', timeZone: 'UTC' });
  const monthLabel = m =>
    intl.formatDate(new Date(Date.UTC(m.year, m.month - 1, 1)), {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });

  return (
    <section className={css.section} aria-labelledby="offer-calendar-heading">
      <div className={css.sectionHeader}>
        <div>
          <h2 id="offer-calendar-heading" className={css.sectionTitle}>
            <FormattedMessage id="SectionOfferCalendar.title" />
          </h2>
          <p className={css.sectionLead}>
            <FormattedMessage id="SectionOfferCalendar.lead" />
          </p>
        </div>
      </div>
      <div className={css.months}>
        {months.map(m => (
          <div key={`${m.year}-${m.month}`} className={css.month}>
            <div className={css.monthName}>{monthLabel(m)}</div>
            <div className={css.weekdays} aria-hidden="true">
              {WEEKDAYS.map(i => (
                <span key={i}>{weekdayLabel(i)}</span>
              ))}
            </div>
            <div className={css.days}>
              {monthDays(m.year, m.month).map((d, i) => {
                if (!d) return <span key={`pad-${i}`} />;
                const offer = byDate[d.iso];
                const isSelected = d.iso === selectedIso;
                if (!offer) {
                  return (
                    <span
                      key={d.iso}
                      className={classNames(css.day, { [css.past]: d.iso < todayIso })}
                    >
                      {d.day}
                    </span>
                  );
                }
                const { savingPercent } = getOfferDetails(offer);
                const title = offer.attributes.title || '';
                const content = (
                  <>
                    {d.day}
                    {savingPercent ? (
                      <span className={css.daySaving}>−{savingPercent}%</span>
                    ) : null}
                  </>
                );
                return isSelected ? (
                  <span
                    key={d.iso}
                    className={classNames(css.day, css.selected)}
                    aria-current="date"
                  >
                    {content}
                  </span>
                ) : (
                  <NamedLink
                    key={d.iso}
                    name="ListingPage"
                    params={{ id: offer.id.uuid, slug: createSlug(title) }}
                    className={classNames(css.day, css.onOffer)}
                    title={title}
                  >
                    {content}
                  </NamedLink>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

/**
 * "Similar venues on offer": four other owners' offers, closest date first.
 */
export const SectionSimilarVenues = props => {
  const { listing } = props;
  const dispatch = useDispatch();
  const config = useConfiguration();
  const [venues, setVenues] = useState([]);
  const listingId = listing?.id?.uuid;

  useEffect(() => {
    if (!listingId) return;
    let active = true;
    Promise.resolve(
      dispatch(fetchSimilarVenueCandidates({ listingImageConfig: config?.layout?.listingImage }))
    )
      .then(action => {
        if (active && Array.isArray(action?.payload)) {
          setVenues(
            rankSimilarVenues(action.payload, listing, todayIsoDate(), 4, { anyProcess: true })
          );
        }
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [listingId]);

  if (venues.length === 0) {
    return null;
  }
  return (
    <section className={css.section} aria-labelledby="similar-venues-heading">
      <div className={css.sectionHeader}>
        <h2 id="similar-venues-heading" className={css.sectionTitle}>
          <FormattedMessage id="SectionSimilarVenues.title" />
        </h2>
        <NamedLink name="SearchPage" className={css.showAll}>
          <FormattedMessage id="SectionSimilarVenues.showAll" />
        </NamedLink>
      </div>
      <ul className={css.similarGrid}>
        {venues.map(v => (
          <li key={v.id.uuid}>
            <ListingCard
              listing={v}
              renderSizes="(max-width: 767px) 50vw, 280px"
              actionSlot={
                <SaveListingButton listingId={v.id.uuid} listingTitle={v.attributes.title} />
              }
            />
          </li>
        ))}
      </ul>
    </section>
  );
};
