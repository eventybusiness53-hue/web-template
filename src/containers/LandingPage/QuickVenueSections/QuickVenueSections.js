import React from 'react';

import { FormattedMessage, useIntl } from '../../../util/reactIntl';
import { NamedLink } from '../../../components';
import CategoryBar from '../../CategoryBar/CategoryBar';

import heroGardenCeremony from '../../../assets/quickvenue/hero-garden-ceremony.jpg';
import heroCourtyard from '../../../assets/quickvenue/hero-courtyard.jpg';
import occasionWedding from '../../../assets/quickvenue/occasion-wedding.jpg';
import occasionCelebration from '../../../assets/quickvenue/occasion-celebration.jpg';
import occasionCorporate from '../../../assets/quickvenue/occasion-corporate.jpg';

import SectionUpcomingOffers, { SectionOffersGrid } from './SectionUpcomingOffers';

import css from './QuickVenueSections.module.css';

/**
 * QuickVenue home page sections ("polished marketplace" design).
 *
 * Custom PageBuilder sections that LandingPage.js injects into the Console-managed landing
 * page (Build > Content > Pages > landing-page). A leading Console "hero" section is replaced
 * by quickvenueHero, whose headline and intro use the Console title and description if set.
 * Other Console sections are kept, after the occasion tiles.
 */

const textOf = field => (typeof field?.content === 'string' ? field.content.trim() : '');

/** Category icons under the header. */
export const SectionQuickVenueCategories = props => (
  <section id={props.sectionId} className={css.categories}>
    <CategoryBar />
  </section>
);

/** Photo hero with headline and two calls to action. */
export const SectionQuickVenueHero = props => {
  const { sectionId, title, description } = props;
  const consoleTitle = textOf(title);
  const consoleDescription = textOf(description);

  return (
    <section id={sectionId} className={css.heroWrap}>
      <div className={css.hero}>
        <img src={heroGardenCeremony} alt="" className={css.heroImage} loading="eager" />
        <div className={css.heroShade} aria-hidden="true" />
        <div className={css.heroContent}>
          <span className={css.heroPill}>
            <FormattedMessage id="QuickVenueHome.heroPill" />
          </span>
          <h1 className={css.heroTitle}>
            {consoleTitle || <FormattedMessage id="QuickVenueHome.heroTitle" />}
          </h1>
          <p className={css.heroLead}>
            {consoleDescription || <FormattedMessage id="QuickVenueHome.heroLead" />}
          </p>
          <div className={css.heroActions}>
            <NamedLink name="SearchPage" className={css.heroPrimary}>
              <FormattedMessage id="QuickVenueHome.heroPrimary" />
            </NamedLink>
            <a href="#how-it-works" className={css.heroSecondary}>
              <FormattedMessage id="QuickVenueHome.heroSecondary" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

const OCCASION_TILES = [
  { id: 'wedding', search: '?pub_categoryLevel1=wedding', image: occasionWedding, large: true },
  { id: 'celebration', search: '?pub_categoryLevel1=celebration', image: occasionCelebration },
  { id: 'corporate', search: '?pub_categoryLevel1=corporate', image: occasionCorporate },
  { id: 'dryHire', search: '?pub_categoryLevel1=dry-hire', image: heroCourtyard },
  { id: 'garden', search: '?keywords=garden', image: heroGardenCeremony },
];

/** "Find a venue for" – large photo tiles linking to search. */
export const SectionQuickVenueOccasions = props => {
  const { sectionId } = props;
  const intl = useIntl();
  return (
    <section id={sectionId} className={css.section}>
      <h2 className={css.sectionTitle}>
        <FormattedMessage id="QuickVenueHome.occasionsTitle" />
      </h2>
      <ul className={css.tiles}>
        {OCCASION_TILES.map(t => (
          <li key={t.id} className={t.large ? css.tileLarge : css.tileItem}>
            <NamedLink name="SearchPage" to={{ search: t.search }} className={css.tile}>
              <img
                src={t.image}
                alt={intl.formatMessage({ id: `QuickVenueHome.tile.${t.id}` })}
                className={css.tileImage}
                loading="lazy"
              />
              <span className={css.tileText}>
                <span className={css.tileName}>
                  <FormattedMessage id={`QuickVenueHome.tile.${t.id}`} />
                </span>
                {t.large ? (
                  <span className={css.tileSub}>
                    <FormattedMessage id="QuickVenueHome.tileWeddingSub" />
                  </span>
                ) : null}
              </span>
            </NamedLink>
          </li>
        ))}
      </ul>
    </section>
  );
};

const STEP_ICONS = [
  'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',
  'M4 5h16v11H8l-4 4zM8 9h8M8 12h5',
  'M5 12l4 4 10-10',
];

const TRUST = [
  { id: 'real', icon: 'M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6z' },
  { id: 'replies', icon: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2' },
  {
    id: 'free',
    icon:
      'M20 12v8H4v-8M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z',
  },
  { id: 'compare', icon: 'M4 7h16M4 12h16M4 17h10' },
];

/** "How QuickVenue works" panel plus a row of reasons to trust it. */
export const SectionQuickVenueHowItWorks = props => {
  const { sectionId } = props;
  return (
    <section id={sectionId} className={css.section}>
      <div className={css.howPanel}>
        <h2 className={css.howTitle}>
          <FormattedMessage id="QuickVenueHome.howTitle" />
        </h2>
        <p className={css.howLead}>
          <FormattedMessage id="QuickVenueHome.howLead" />
        </p>
        <ol className={css.steps}>
          {STEP_ICONS.map((icon, i) => (
            <li key={icon} className={css.step}>
              <span className={css.stepIcon} aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d={icon} />
                </svg>
              </span>
              <span className={css.stepNumber}>
                <FormattedMessage id="QuickVenueHome.stepLabel" values={{ n: i + 1 }} />
              </span>
              <span className={css.stepTitle}>
                <FormattedMessage id={`QuickVenueHome.step${i + 1}Title`} />
              </span>
              <span className={css.stepText}>
                <FormattedMessage id={`QuickVenueHome.step${i + 1}Text`} />
              </span>
            </li>
          ))}
        </ol>
      </div>
      <ul className={css.trust}>
        {TRUST.map(t => (
          <li key={t.id}>
            <svg className={css.trustIcon} viewBox="0 0 24 24" aria-hidden="true">
              <path d={t.icon} />
            </svg>
            <span className={css.trustTitle}>
              <FormattedMessage id={`QuickVenueHome.trust.${t.id}Title`} />
            </span>
            <span className={css.trustText}>
              <FormattedMessage id={`QuickVenueHome.trust.${t.id}Text`} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

/** Dark band inviting venue owners, with an example of an enquiry they would receive. */
export const SectionQuickVenueVenueOwners = props => {
  const { sectionId } = props;
  return (
    <section id={sectionId} className={css.section}>
      <div className={css.owners}>
        <div className={css.ownersText}>
          <span className={css.ownersEyebrow}>
            <FormattedMessage id="QuickVenueHome.ownersEyebrow" />
          </span>
          <h2 className={css.ownersTitle}>
            <FormattedMessage id="QuickVenueHome.ownersTitle" />
          </h2>
          <p className={css.ownersLead}>
            <FormattedMessage id="QuickVenueHome.ownersLead" />
          </p>
          <div className={css.ownersActions}>
            <NamedLink name="NewListingPage" className={css.ownersPrimary}>
              <FormattedMessage id="QuickVenueHome.ownersPrimary" />
            </NamedLink>
            <NamedLink name="SignupPage" className={css.ownersSecondary}>
              <FormattedMessage id="QuickVenueHome.ownersSecondary" />
            </NamedLink>
          </div>
        </div>
        <div className={css.ownersMedia}>
          <img src={occasionCorporate} alt="" className={css.ownersImage} loading="lazy" />
          <div className={css.ownersCard} aria-hidden="true">
            <span className={css.ownersCardLabel}>
              <FormattedMessage id="QuickVenueHome.ownersCardLabel" />
            </span>
            <span className={css.ownersCardTitle}>
              <FormattedMessage id="QuickVenueHome.ownersCardTitle" />
            </span>
            <span className={css.ownersCardText}>
              <FormattedMessage id="QuickVenueHome.ownersCardText" />
            </span>
            <span className={css.ownersCardActions}>
              <span className={css.ownersCardReply}>
                <FormattedMessage id="QuickVenueHome.ownersCardReply" />
              </span>
              <span className={css.ownersCardOffer}>
                <FormattedMessage id="QuickVenueHome.ownersCardOffer" />
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export const quickVenueSectionComponents = {
  quickvenueCategories: { component: SectionQuickVenueCategories },
  quickvenueHero: { component: SectionQuickVenueHero },
  quickvenueUpcomingOffers: { component: SectionUpcomingOffers },
  quickvenueOffersGrid: { component: SectionOffersGrid },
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
  const maybe = (id, sectionType) => (hasId(id) ? [] : [{ sectionType, sectionId: id }]);

  const heroIndex = sections.findIndex(s => s?.sectionType === 'hero');
  const consoleHero = heroIndex === 0 ? sections[0] : null;
  const rest = consoleHero ? sections.slice(1) : sections;

  const hero = {
    ...(consoleHero || {}),
    sectionType: 'quickvenueHero',
    sectionId: consoleHero?.sectionId || 'hero',
  };

  return {
    ...pageData,
    sections: [
      ...maybe('categories', 'quickvenueCategories'),
      hero,
      ...maybe('upcoming-offers', 'quickvenueUpcomingOffers'),
      ...maybe('date-offers', 'quickvenueOffersGrid'),
      ...maybe('occasions', 'quickvenueOccasions'),
      ...rest.slice(0, 1),
      ...maybe('how-it-works', 'quickvenueHowItWorks'),
      ...rest.slice(1),
      ...maybe('for-venues', 'quickvenueVenueOwners'),
    ],
  };
};
