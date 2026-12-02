import React, { useEffect, useState } from 'react';
import { connect } from 'react-redux';
import classNames from 'classnames';

import { FormattedMessage, useIntl } from '../../util/reactIntl';
import { formatMoney } from '../../util/currency';
import { createSlug } from '../../util/urlHelpers';
import { formatOfferDate, getOfferDetails } from '../../util/offers';
import { waitingTime } from '../../util/enquiries';
import { getReplyTime, replyTimeBucket } from '../../util/replyTime';
import { TX_TRANSITION_ACTOR_PROVIDER } from '../../transactions/transaction';
import { getMarketplaceEntities } from '../../ducks/marketplaceData.duck';
import { isScrollingDisabled } from '../../ducks/ui.duck';

import {
  Avatar,
  H1,
  IconSpinner,
  LayoutSingleColumn,
  NamedLink,
  Page,
  UserDisplayName,
} from '../../components';

import TopbarContainer from '../TopbarContainer/TopbarContainer';
import FooterContainer from '../FooterContainer/FooterContainer';
import { getStateData } from '../InboxPage/InboxPage.stateData';
import { localTodayIso } from '../VenueCalendarPage/VenueCalendarPage.helpers';

import {
  summariseDashboard,
  QUIET_DATE_WINDOW_DAYS,
  setupChecklist,
} from './VenueDashboardPage.helpers';
import SetupChecklist from './SetupChecklist';
import { closePastOffers, getDashboardListings, refreshReplyTime } from './VenueDashboardPage.duck';

import css from './VenueDashboardPage.module.css';

const MAX_LIST_ROWS = 5;

const Stat = ({ labelId, value, noteId, noteValues, emphasise }) => (
  <div className={css.stat}>
    <p className={css.statLabel}>
      <FormattedMessage id={labelId} />
    </p>
    <p className={css.statValue}>{value}</p>
    {noteId ? (
      <p className={classNames(css.statNote, { [css.statNoteWarn]: emphasise })}>
        <FormattedMessage id={noteId} values={noteValues} />
      </p>
    ) : null}
  </div>
);

/**
 * Venue dashboard ("Today"): enquiries waiting for a reply, the next live offers and
 * upcoming Fridays to Sundays with no offer yet, each linked to the place to act on it.
 *
 * @component
 * @returns {JSX.Element}
 */
export const VenueDashboardPageComponent = props => {
  const {
    currentUser,
    listings,
    transactions,
    fetchInProgress,
    listingsError,
    enquiriesError,
    scrollingDisabled,
    closeInProgress,
    closeError,
    onClosePastOffers,
    onRefreshReplyTime,
  } = props;
  const intl = useIntl();

  // Measure reply time in the background once the signed-in venue is known
  const currentUserId = currentUser?.id?.uuid;
  const [measuredReply, setMeasuredReply] = useState(null);
  useEffect(() => {
    if (!currentUserId || !onRefreshReplyTime) return;
    let active = true;
    Promise.resolve(onRefreshReplyTime())
      .then(action => {
        if (active && action?.payload?.hours != null) setMeasuredReply(action.payload);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [currentUserId]);
  const replyTime = measuredReply || getReplyTime(currentUser);
  const replyBucket = replyTime ? replyTimeBucket(replyTime.hours) : null;

  const todayIso = localTodayIso();
  const enquiries = transactions
    .map(tx => {
      try {
        return {
          tx,
          stateData: getStateData({
            transaction: tx,
            transactionRole: TX_TRANSITION_ACTOR_PROVIDER,
            intl,
          }),
        };
      } catch (e) {
        // Transitions this app does not know about are left out, as in the inbox
        return null;
      }
    })
    .filter(Boolean);

  const { pastLiveOffers, needsReply, liveOffers, quietDates, hasListings } = summariseDashboard({
    listings,
    enquiries,
    todayIso,
  });

  const checklist = setupChecklist({ currentUser, listings, todayIso });

  const firstName = currentUser?.attributes?.profile?.firstName;
  const oldestWaiting = needsReply[0]
    ? waitingTime(needsReply[0].tx.attributes.lastTransitionedAt)
    : null;
  const nextOffer = liveOffers[0];

  return (
    <Page
      title={intl.formatMessage({ id: 'VenueDashboardPage.title' })}
      scrollingDisabled={scrollingDisabled}
    >
      <LayoutSingleColumn topbar={<TopbarContainer />} footer={<FooterContainer />}>
        <div className={css.root}>
          <header className={css.header}>
            <div>
              <p className={css.eyebrow}>
                <FormattedMessage id="VenueDashboardPage.eyebrow" />
              </p>
              <H1 className={css.title}>
                {firstName ? (
                  <FormattedMessage id="VenueDashboardPage.greeting" values={{ name: firstName }} />
                ) : (
                  <FormattedMessage id="VenueDashboardPage.title" />
                )}
              </H1>
            </div>
            <div className={css.headerActions}>
              <NamedLink name="VenueInsightsPage" className={css.secondaryLink}>
                <FormattedMessage id="VenueDashboardPage.openInsights" />
              </NamedLink>
              <NamedLink name="VenueCalendarPage" className={css.secondaryLink}>
                <FormattedMessage id="VenueDashboardPage.openCalendar" />
              </NamedLink>
              <NamedLink name="NewListingPage" className={css.primaryLink}>
                <FormattedMessage id="VenueDashboardPage.newListing" />
              </NamedLink>
            </div>
          </header>

          {!fetchInProgress ? <SetupChecklist items={checklist} /> : null}

          {fetchInProgress && listings.length === 0 ? (
            <div className={css.loading}>
              <IconSpinner />
            </div>
          ) : null}

          {pastLiveOffers.length > 0 ? (
            <div className={css.pastOffers} role="status">
              <p className={css.pastOffersText}>
                <FormattedMessage
                  id="VenueDashboardPage.pastOffers"
                  values={{ count: pastLiveOffers.length }}
                />
              </p>
              <button
                type="button"
                className={css.pastOffersButton}
                disabled={closeInProgress}
                onClick={() => onClosePastOffers(pastLiveOffers.map(l => l.id))}
              >
                <FormattedMessage
                  id={
                    closeInProgress
                      ? 'VenueDashboardPage.closing'
                      : 'VenueDashboardPage.closePastOffers'
                  }
                />
              </button>
              {closeError ? (
                <p className={css.error} role="alert">
                  <FormattedMessage id="VenueDashboardPage.closeError" />
                </p>
              ) : null}
            </div>
          ) : null}

          <div className={css.stats}>
            <Stat
              labelId="VenueDashboardPage.statNeedsReply"
              value={needsReply.length}
              noteId={oldestWaiting ? 'VenueDashboardPage.statOldest' : null}
              noteValues={oldestWaiting || undefined}
              emphasise
            />
            <Stat
              labelId="VenueDashboardPage.statLiveOffers"
              value={liveOffers.length}
              noteId={nextOffer ? 'VenueDashboardPage.statNextOffer' : null}
              noteValues={
                nextOffer
                  ? { date: formatOfferDate(nextOffer.attributes.publicData.offer_date) }
                  : undefined
              }
            />
            <Stat
              labelId="VenueDashboardPage.statReplyTime"
              value={
                replyBucket ? (
                  <FormattedMessage
                    id="VenueDashboardPage.statReplyValue"
                    values={{ bucket: replyBucket }}
                  />
                ) : (
                  '–'
                )
              }
              noteId={
                replyTime ? 'VenueDashboardPage.statReplyNote' : 'VenueDashboardPage.statReplyEmpty'
              }
              noteValues={replyTime ? { count: replyTime.samples } : undefined}
            />
            <Stat
              labelId="VenueDashboardPage.statQuietDates"
              value={quietDates.length}
              noteId="VenueDashboardPage.statQuietNote"
              noteValues={{ days: QUIET_DATE_WINDOW_DAYS }}
            />
          </div>

          <div className={css.columns}>
            {/* Needs a reply */}
            <section className={css.card} aria-labelledby="needs-reply">
              <div className={css.cardHeader}>
                <h2 id="needs-reply" className={css.cardTitle}>
                  <FormattedMessage id="VenueDashboardPage.needsReplyTitle" />
                </h2>
                <NamedLink name="InboxPage" params={{ tab: 'sales' }} className={css.textLink}>
                  <FormattedMessage id="VenueDashboardPage.allEnquiries" />
                </NamedLink>
              </div>
              {enquiriesError ? (
                <p className={css.error} role="alert">
                  <FormattedMessage id="VenueDashboardPage.enquiriesError" />
                </p>
              ) : needsReply.length === 0 ? (
                <p className={css.empty}>
                  <FormattedMessage id="VenueDashboardPage.noneWaiting" />
                </p>
              ) : (
                <ul className={css.list}>
                  {needsReply.slice(0, MAX_LIST_ROWS).map(({ tx }) => {
                    const waited = waitingTime(tx.attributes.lastTransitionedAt);
                    const offerDate = formatOfferDate(
                      tx.listing?.attributes?.publicData?.offer_date
                    );
                    return (
                      <li key={tx.id.uuid}>
                        <NamedLink
                          name="SaleDetailsPage"
                          params={{ id: tx.id.uuid }}
                          className={css.row}
                        >
                          <Avatar user={tx.customer} className={css.avatar} disableProfileLink />
                          <span className={css.rowMain}>
                            <span className={css.rowTitle}>
                              <UserDisplayName user={tx.customer} intl={intl} />
                            </span>
                            <span className={css.rowSub}>
                              {tx.listing?.attributes?.title}
                              {offerDate ? <span className={css.dateChip}>{offerDate}</span> : null}
                            </span>
                          </span>
                          {waited ? (
                            <span className={css.waiting}>
                              <FormattedMessage id="InboxPage.waitingFor" values={waited} />
                            </span>
                          ) : null}
                        </NamedLink>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Quiet dates */}
            <section className={css.quietCard} aria-labelledby="quiet-dates">
              <p className={css.quietEyebrow}>
                <FormattedMessage id="VenueDashboardPage.quietEyebrow" />
              </p>
              <h2 id="quiet-dates" className={css.quietTitle}>
                {quietDates.length > 0 ? (
                  <FormattedMessage
                    id="VenueDashboardPage.quietTitle"
                    values={{ count: quietDates.length, days: QUIET_DATE_WINDOW_DAYS }}
                  />
                ) : (
                  <FormattedMessage id="VenueDashboardPage.quietNone" />
                )}
              </h2>
              <p className={css.quietText}>
                <FormattedMessage id="VenueDashboardPage.quietText" />
              </p>
              {quietDates.length > 0 ? (
                <ul className={css.quietDates}>
                  {quietDates.map(iso => (
                    <li key={iso}>
                      <NamedLink
                        name="VenueCalendarPage"
                        to={{ search: `?date=${iso}` }}
                        className={css.quietDate}
                        title={intl.formatMessage(
                          { id: 'VenueDashboardPage.publishFor' },
                          { date: formatOfferDate(iso) }
                        )}
                      >
                        {formatOfferDate(iso)}
                      </NamedLink>
                    </li>
                  ))}
                </ul>
              ) : null}
              {!hasListings && !fetchInProgress && !listingsError ? (
                <NamedLink name="NewListingPage" className={css.quietButton}>
                  <FormattedMessage id="VenueDashboardPage.createFirstListing" />
                </NamedLink>
              ) : (
                <NamedLink
                  name="VenueCalendarPage"
                  to={quietDates[0] ? { search: `?date=${quietDates[0]}` } : undefined}
                  className={css.quietButton}
                >
                  <FormattedMessage id="VenueDashboardPage.publishOffers" />
                </NamedLink>
              )}
            </section>

            {/* Upcoming live offers */}
            <section className={css.card} aria-labelledby="live-offers">
              <div className={css.cardHeader}>
                <h2 id="live-offers" className={css.cardTitle}>
                  <FormattedMessage id="VenueDashboardPage.liveOffersTitle" />
                </h2>
                <NamedLink name="ManageListingsPage" className={css.textLink}>
                  <FormattedMessage id="VenueDashboardPage.allListings" />
                </NamedLink>
              </div>
              {listingsError ? (
                <p className={css.error} role="alert">
                  <FormattedMessage id="VenueDashboardPage.listingsError" />
                </p>
              ) : liveOffers.length === 0 ? (
                <p className={css.empty}>
                  <FormattedMessage id="VenueDashboardPage.noLiveOffers" />
                </p>
              ) : (
                <ul className={css.list}>
                  {liveOffers.slice(0, MAX_LIST_ROWS).map(listing => {
                    const { offerDate, savingPercent } = getOfferDetails(listing);
                    const price = listing.attributes.price;
                    return (
                      <li key={listing.id.uuid}>
                        <NamedLink
                          name="ListingPage"
                          params={{
                            id: listing.id.uuid,
                            slug: createSlug(listing.attributes.title || ''),
                          }}
                          className={css.row}
                        >
                          <span className={css.rowDate}>{offerDate}</span>
                          <span className={css.rowMain}>
                            <span className={css.rowTitle}>{listing.attributes.title}</span>
                            <span className={css.rowSub}>
                              {price ? formatMoney(intl, price) : null}
                            </span>
                          </span>
                          {savingPercent ? (
                            <span className={css.saving}>
                              <FormattedMessage
                                id="VenueCalendarPage.saveBadge"
                                values={{ percent: savingPercent }}
                              />
                            </span>
                          ) : null}
                        </NamedLink>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </div>
      </LayoutSingleColumn>
    </Page>
  );
};

const mapStateToProps = state => {
  const {
    transactionIds,
    fetchInProgress,
    listingsError,
    enquiriesError,
    closeInProgress,
    closeError,
  } = state.VenueDashboardPage;
  const transactions = getMarketplaceEntities(
    state,
    transactionIds.map(id => ({ id, type: 'transaction' }))
  );
  return {
    currentUser: state.user.currentUser,
    listings: getDashboardListings(state),
    transactions,
    fetchInProgress,
    listingsError,
    enquiriesError,
    closeInProgress,
    closeError,
    scrollingDisabled: isScrollingDisabled(state),
  };
};

const mapDispatchToProps = dispatch => ({
  onClosePastOffers: ids => dispatch(closePastOffers(ids)),
  onRefreshReplyTime: () => dispatch(refreshReplyTime()),
});

const VenueDashboardPage = connect(
  mapStateToProps,
  mapDispatchToProps
)(VenueDashboardPageComponent);

export default VenueDashboardPage;
