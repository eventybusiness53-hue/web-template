import React from 'react';
import classNames from 'classnames';

import { FormattedMessage, useIntl } from '../../../util/reactIntl';

import { NamedLink } from '../../../components';

import heroCoupleArch from '../../../assets/quickvenue/hero-couple-arch.jpg';
import heroGardenCeremony from '../../../assets/quickvenue/hero-garden-ceremony.jpg';
import heroCourtyard from '../../../assets/quickvenue/hero-courtyard.jpg';
import occasionWedding from '../../../assets/quickvenue/occasion-wedding.jpg';
import occasionCelebration from '../../../assets/quickvenue/occasion-celebration.jpg';
import occasionCorporate from '../../../assets/quickvenue/occasion-corporate.jpg';

import SectionUpcomingOffers from './SectionUpcomingOffers';

import css from './QuickVenueSections.module.css';

/**
 * QuickVenue landing page sections (from the QuickVenue redesign canvas).
 *
 * These are custom PageBuilder sections. LandingPage.js injects them into the
 * landing page that is managed in Sharetribe Console (Build > Content > Pages > landing-page):
 * - quickvenueHero replaces the first Console "hero" section (its title and description,
 *   if set in Console, are used as the headline and intro text).
 * - quickvenueHowItWorks and quickvenueVenueOwners are added after the hero and at the end,
 *   unless Console already has sections with the IDs "how-it-works" / "for-venues".
 */

const OCCASIONS = [
  { messageId: 'QuickVenueSections.occasionWedding', category: 'wedding' },
  { messageId: 'QuickVenueSections.occasionCelebration', category: 'celebration' },
  { messageId: 'QuickVenueSections.occasionCorporate', category: 'corporate' },
  { messageId: 'QuickVenueSections.occasionDryHire', category: 'dry-hire' },
];

const TRUST_POINTS = [
  'QuickVenueSections.trustTerms',
  'QuickVenueSections.trustPricing',
  'QuickVenueSections.trustEnquire',
];

const STEPS = [1, 2, 3];

const IconCheck = () => (
  <svg className={css.checkIcon} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12l5 5L20 7" />
  </svg>
);

const IconSparkle = () => (
  <svg className={css.sparkleIcon} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
  </svg>
);

const emphasis = className => ({ em: chunks => <em className={className}>{chunks}</em> });

const textOf = field => (typeof field?.content === 'string' ? field.content.trim() : '');

/**
 * Hero: headline, "describe your event" keyword search and occasion shortcuts.
 * The search form submits to the search page (/s) with a keywords query, so it also
 * works before JavaScript has loaded. Keyword search must be enabled in Console
 * (Build > Listings > Listing search) for the keywords to filter results.
 */
export const SectionQuickVenueHero = props => {
  const { sectionId, title, description } = props;
  const consoleTitle = textOf(title);
  const consoleDescription = textOf(description);
  const intl = useIntl();

  return (
    <section id={sectionId} className={css.hero}>
      <div className={css.heroInner}>
        <div className={css.heroText}>
          <p className={css.eyebrow}>
            <FormattedMessage id="QuickVenueSections.heroEyebrow" />
          </p>
          {consoleTitle ? (
            <h1 className={css.heroTitle}>{consoleTitle}</h1>
          ) : (
            <h1 className={css.heroTitle}>
              <FormattedMessage id="QuickVenueSections.heroTitle" values={emphasis(css.accent)} />
            </h1>
          )}
          <p className={css.heroLead}>
            {consoleDescription || <FormattedMessage id="QuickVenueSections.heroLead" />}
          </p>

          <form className={css.searchForm} method="get" action="/s" role="search">
            <label htmlFor="qv-hero-keywords" className={css.visuallyHidden}>
              <FormattedMessage id="QuickVenueSections.searchLabel" />
            </label>
            <div className={css.searchField}>
              <IconSparkle />
              <input
                id="qv-hero-keywords"
                name="keywords"
                type="search"
                className={css.searchInput}
                placeholder={intl.formatMessage({ id: 'QuickVenueSections.searchPlaceholder' })}
                autoComplete="off"
              />
            </div>
            <button type="submit" className={css.searchButton}>
              <FormattedMessage id="QuickVenueSections.searchButton" />{' '}
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <div className={css.chips}>
            <span className={css.chipsLabel}>
              <FormattedMessage id="QuickVenueSections.chipsLabel" />
            </span>
            {OCCASIONS.map(o => (
              <NamedLink
                key={o.category}
                name="SearchPage"
                to={{ search: `?pub_categoryLevel1=${o.category}` }}
                className={css.chip}
              >
                <FormattedMessage id={o.messageId} />
              </NamedLink>
            ))}
          </div>

          <ul className={css.trustList}>
            {TRUST_POINTS.map(messageId => (
              <li key={messageId} className={css.trustItem}>
                <IconCheck />
                <FormattedMessage id={messageId} />
              </li>
            ))}
          </ul>
        </div>

        <div className={css.collage} aria-hidden="true">
          <img
            src={heroGardenCeremony}
            alt=""
            className={classNames(css.tile, css.tileMain)}
            loading="eager"
          />
          <img src={heroCoupleArch} alt="" className={classNames(css.tile, css.tileSide)} />
          <img src={heroCourtyard} alt="" className={classNames(css.tile, css.tileBottom)} />
        </div>
      </div>
    </section>
  );
};

const OCCASION_CARDS = [
  { id: 'wedding', image: occasionWedding },
  { id: 'celebration', image: occasionCelebration },
  { id: 'corporate', image: occasionCorporate },
];

/** "What are you planning?" – photo cards linking to search by occasion. */
export const SectionQuickVenueOccasions = props => {
  const { sectionId } = props;
  const intl = useIntl();
  return (
    <section id={sectionId} className={css.occasions}>
      <div className={css.occasionsInner}>
        <p className={css.eyebrow}>
          <FormattedMessage id="QuickVenueSections.occasionsEyebrow" />
        </p>
        <h2 className={css.sectionTitle}>
          <FormattedMessage id="QuickVenueSections.occasionsTitle" />
        </h2>
        <ul className={css.occasionGrid}>
          {OCCASION_CARDS.map(card => (
            <li key={card.id}>
              <NamedLink
                name="SearchPage"
                to={{ search: `?pub_categoryLevel1=${card.id}` }}
                className={css.occasionCard}
              >
                <img
                  src={card.image}
                  alt={intl.formatMessage({ id: `QuickVenueSections.occasionAlt.${card.id}` })}
                  className={css.occasionImage}
                  loading="lazy"
                />
                <span className={css.occasionText}>
                  <span className={css.occasionName}>
                    <FormattedMessage id={`QuickVenueSections.occasionCard.${card.id}`} />
                  </span>
                  <span className={css.occasionLink}>
                    <FormattedMessage id="QuickVenueSections.occasionExplore" />
                  </span>
                </span>
              </NamedLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

/** "How it works" – the three enquire-first steps. */
export const SectionQuickVenueHowItWorks = props => {
  const { sectionId } = props;
  return (
    <section id={sectionId} className={css.how}>
      <div className={css.howInner}>
        <div>
          <p className={css.eyebrow}>
            <FormattedMessage id="QuickVenueSections.howEyebrow" />
          </p>
          <h2 className={css.sectionTitle}>
            <FormattedMessage id="QuickVenueSections.howTitle" values={emphasis(css.accent)} />
          </h2>
          <p className={css.sectionLead}>
            <FormattedMessage id="QuickVenueSections.howLead" />
          </p>
        </div>
        <ol className={css.steps}>
          {STEPS.map(n => (
            <li key={n} className={css.step}>
              <span className={css.stepNumber}>{`0${n}`}</span>
              <div>
                <p className={css.stepTitle}>
                  <FormattedMessage id={`QuickVenueSections.step${n}Title`} />
                </p>
                <p className={css.stepText}>
                  <FormattedMessage id={`QuickVenueSections.step${n}Text`} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

/** Dark band inviting venue owners to list their quiet dates. */
export const SectionQuickVenueVenueOwners = props => {
  const { sectionId } = props;
  return (
    <section id={sectionId} className={css.ownersWrap}>
      <div className={css.owners}>
        <div>
          <p className={classNames(css.eyebrow, css.eyebrowOnDark)}>
            <FormattedMessage id="QuickVenueSections.ownersEyebrow" />
          </p>
          <h2 className={classNames(css.sectionTitle, css.titleOnDark)}>
            <FormattedMessage
              id="QuickVenueSections.ownersTitle"
              values={emphasis(css.accentWarm)}
            />
          </h2>
          <p className={css.ownersLead}>
            <FormattedMessage id="QuickVenueSections.ownersLead" />
          </p>
        </div>
        <div className={css.ownersActions}>
          <NamedLink name="SignupPage" className={css.ownersPrimary}>
            <FormattedMessage id="QuickVenueSections.ownersPrimary" />
          </NamedLink>
          <NamedLink name="NewListingPage" className={css.ownersSecondary}>
            <FormattedMessage id="QuickVenueSections.ownersSecondary" />
          </NamedLink>
        </div>
      </div>
    </section>
  );
};

export const quickVenueSectionComponents = {
  quickvenueHero: { component: SectionQuickVenueHero },
  quickvenueUpcomingOffers: { component: SectionUpcomingOffers },
  quickvenueOccasions: { component: SectionQuickVenueOccasions },
  quickvenueHowItWorks: { component: SectionQuickVenueHowItWorks },
  quickvenueVenueOwners: { component: SectionQuickVenueVenueOwners },
};

/**
 * Takes the landing page data from Console and returns it with the QuickVenue sections in place.
 * Returns the data untouched if it has no sections (the fallback page is used then).
 */
export const withQuickVenueSections = pageData => {
  const sections = pageData?.sections;
  if (!Array.isArray(sections)) {
    return pageData;
  }
  const hasId = id => sections.some(s => s?.sectionId === id);

  const heroIndex = sections.findIndex(s => s?.sectionType === 'hero');
  const consoleHero = heroIndex === 0 ? sections[0] : null;
  const rest = consoleHero ? sections.slice(1) : sections;

  const hero = {
    ...(consoleHero || {}),
    sectionType: 'quickvenueHero',
    sectionId: consoleHero?.sectionId || 'hero',
  };
  const upcoming = hasId('upcoming-offers')
    ? []
    : [{ sectionType: 'quickvenueUpcomingOffers', sectionId: 'upcoming-offers' }];
  const occasions = hasId('occasions')
    ? []
    : [{ sectionType: 'quickvenueOccasions', sectionId: 'occasions' }];
  const how = hasId('how-it-works')
    ? []
    : [{ sectionType: 'quickvenueHowItWorks', sectionId: 'how-it-works' }];
  const owners = hasId('for-venues')
    ? []
    : [{ sectionType: 'quickvenueVenueOwners', sectionId: 'for-venues' }];

  return {
    ...pageData,
    sections: [
      hero,
      ...upcoming,
      ...occasions,
      ...rest.slice(0, 1),
      ...how,
      ...rest.slice(1),
      ...owners,
    ],
  };
};
