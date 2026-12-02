// ⚠️ If you modify the styling of this component and you're using the SectionListings component in your marketplace (featured listings)
// please reflect those changes in the calculateCarouselHeight function in SectionListing.js to avoid layout issues
import React from 'react';
import classNames from 'classnames';

import { useConfiguration } from '../../context/configurationContext';

import { useIntl } from '../../util/reactIntl';
import { requireListingImage } from '../../util/configHelpers';
import { lazyLoadWithDimensions } from '../../util/uiHelpers';
import { createSlug } from '../../util/urlHelpers';
import { getOfferDetails, formatWholeDollars } from '../../util/offers';

import {
  AspectRatioWrapper,
  NamedLink,
  ResponsiveImage,
  ListingCardThumbnail,
} from '../../components';

import { getListingCardTranslations } from './ListingCard.helpers';

import { getReplyTime, replyTimeBucket } from '../../util/replyTime';
import css from './ListingCard.module.css';

const LazyImage = lazyLoadWithDimensions(ResponsiveImage, { nearViewportMargin: 600 });

export { getOfferDetails };

/**
 * ListingCardImage
 * Component responsible for rendering the image part of the listing card.
 * It either renders the first image from the listing's images array with lazy loading,
 * or a stylized placeholder if images are disabled for the listing type.
 * Also wraps the image in a fixed aspect ratio container for consistent layout.
 * @component
 * @param {Object} props
 * @param {Object} props.listing listing entity with image data
 * @param {Function?} props.setActivePropsMaybe mouse enter/leave handlers for map highlighting
 * @param {string} props.title listing title for alt text
 * @param {string} props.renderSizes img/srcset size rules
 * @param {number} props.aspectWidth aspect ratio width
 * @param {number} props.aspectHeight aspect ratio height
 * @param {string} props.variantPrefix image variant prefix (e.g. "listing-card")
 * @param {boolean} props.showListingImage whether to show actual listing image or not
 * @param {Object?} props.style the background color for the listing card with no image
 * @returns {JSX.Element} listing image with fixed aspect ratio or fallback preview
 */
const ListingCardImage = props => {
  const {
    listing,
    setActivePropsMaybe,
    title,
    renderSizes,
    aspectWidth,
    aspectHeight,
    variantPrefix,
    aspectRatioClassName,
    lazyLoadImage,
  } = props;

  const firstImage = listing?.images?.[0] || null;
  const variants = firstImage
    ? Object.keys(firstImage?.attributes?.variants).filter(k => k.startsWith(variantPrefix))
    : [];

  const aspectRatioClass = aspectRatioClassName || css.aspectRatioWrapper;
  const ImageComponent = lazyLoadImage ? LazyImage : ResponsiveImage;

  return (
    <AspectRatioWrapper
      className={aspectRatioClass}
      width={aspectWidth}
      height={aspectHeight}
      {...setActivePropsMaybe}
    >
      <ImageComponent
        rootClassName={css.rootForImage}
        alt={title}
        image={firstImage}
        variants={variants}
        sizes={renderSizes}
      />
    </AspectRatioWrapper>
  );
};

/**
 * ListingCard
 *
 * @component
 * @param {Object} props
 * @param {string?} props.className add more style rules in addition to component's own css.root
 * @param {string?} props.rootClassName overwrite components own css.root
 * @param {string?} props.aspectRatioClassName custom className for AspectRatioWrapper component
 * @param {Object} props.listing API entity: listing or ownListing
 * @param {string?} props.renderSizes for img/srcset
 * @param {Function?} props.setActiveListing
 * @param {boolean?} props.showAuthorInfo
 * @param {{width: number, height: number}} [props.imageAspect] photo shape for this card
 * @param {React.ReactNode} [props.photoTag] small label in the photo's bottom-left corner
 * @param {boolean} [props.showReplyTime] venue's usual reply time next to the title
 * @param {boolean} [props.showCapacity] "Up to N guests" in place of the venue name
 * @returns {JSX.Element} listing card to be used in search result panel etc.
 */
// QuickVenue: venue capacity, from whichever capacity field the marketplace uses
const CAPACITY_KEYS = ['max_guests', 'capacity', 'guest_capacity', 'maxGuests'];
export const getCapacity = publicData => {
  const key = CAPACITY_KEYS.find(k => Number(publicData?.[k]) > 0);
  return key ? Number(publicData[key]) : null;
};

export const ListingCard = props => {
  const config = useConfiguration();
  const intl = props.intl || useIntl();

  const {
    className,
    rootClassName,
    aspectRatioClassName,
    darkMode,
    listing,
    renderSizes,
    setActiveListing,
    showAuthorInfo = true,
    lazyLoadImage = true,
    actionSlot,
    imageAspect,
    photoTag,
    showReplyTime = false,
    showCapacity = false,
  } = props;

  const translations = getListingCardTranslations(listing, config, intl);
  const {
    titlePlain,
    titleFormatted,
    cardAriaLabel,
    showPrice,
    priceTooltip,
    priceMessage,
    authorName,
  } = translations;

  // With an action (e.g. a save button) the card sits in a wrapper, so the button is not
  // nested inside the card's link
  const classes = actionSlot
    ? classNames(rootClassName || css.root)
    : classNames(rootClassName || css.root, className);
  const { offerDate, standardPrice, savingPercent } = getOfferDetails(listing);
  const currency = listing?.attributes?.price?.currency || 'AUD';

  const id = listing?.id?.uuid;
  const { title = '', publicData } = listing?.attributes || {};
  const slug = createSlug(title);

  const { listingType, cardStyle } = publicData || {};
  const validListingTypes = config.listing.listingTypes || [];
  const foundListingTypeConfig = validListingTypes.find(conf => conf.listingType === listingType);
  // Render the listing image only if listing images are enabled in the listing type
  const showListingImage = requireListingImage(foundListingTypeConfig);

  const {
    aspectWidth: configAspectWidth = 1,
    aspectHeight: configAspectHeight = 1,
    variantPrefix = 'listing-card',
  } = config.layout.listingImage;
  // QuickVenue: a row can ask for its own photo shape (images are cropped to fill)
  const aspectWidth = imageAspect?.width || configAspectWidth;
  const aspectHeight = imageAspect?.height || configAspectHeight;

  const reply = showReplyTime ? getReplyTime(listing?.author) : null;
  const replyBucket = reply ? replyTimeBucket(reply.hours) : null;
  const capacity = showCapacity ? getCapacity(publicData) : null;

  // Sets the listing as active in the search map when hovered (if the search map is enabled)
  const setActivePropsMaybe = setActiveListing
    ? {
        onMouseEnter: () => setActiveListing(listing?.id),
        onMouseLeave: () => setActiveListing(null),
      }
    : null;

  const card = (
    <NamedLink
      className={classes}
      name="ListingPage"
      params={{ id, slug }}
      ariaLabel={cardAriaLabel}
    >
      <div className={css.media}>
        {showListingImage ? (
          <ListingCardImage
            renderSizes={renderSizes}
            title={titlePlain}
            listing={listing}
            setActivePropsMaybe={setActivePropsMaybe}
            aspectWidth={aspectWidth}
            aspectHeight={aspectHeight}
            variantPrefix={variantPrefix}
            aspectRatioClassName={aspectRatioClassName}
            lazyLoadImage={lazyLoadImage}
          />
        ) : (
          <ListingCardThumbnail
            style={cardStyle}
            listingTitle={title}
            className={aspectRatioClassName}
            width={aspectWidth}
            height={aspectHeight}
            setActivePropsMaybe={setActivePropsMaybe}
          />
        )}
        {photoTag ? <span className={css.photoTag}>{photoTag}</span> : null}
        {savingPercent ? (
          <span className={css.savingBadge}>
            {intl.formatMessage({ id: 'OrderPanel.offerSaving' }, { percent: savingPercent })}
          </span>
        ) : null}
      </div>
      <div className={css.info}>
        <div className={css.mainInfo}>
          {showListingImage && (
            <div className={css.titleRow}>
              <div className={classNames(css.title, { [css.lightText]: darkMode })}>
                {titleFormatted}
              </div>
              {replyBucket ? (
                <span className={css.replyShort}>
                  {intl.formatMessage({ id: 'ListingCard.replyShort' }, { bucket: replyBucket })}
                </span>
              ) : null}
            </div>
          )}
          {capacity ? (
            <div className={css.authorInfo}>
              {intl.formatMessage({ id: 'ListingCard.capacity' }, { count: capacity })}
            </div>
          ) : null}
          {showAuthorInfo && !capacity ? (
            <div className={classNames(css.authorInfo, { [css.lightText]: darkMode })}>
              {authorName}
            </div>
          ) : null}
          {offerDate ? <div className={css.offerDate}>{offerDate}</div> : null}
        </div>
        {showPrice ? (
          <div className={css.price} title={priceTooltip}>
            {standardPrice ? (
              <span className={css.standardPrice}>
                {formatWholeDollars(standardPrice, currency)}
              </span>
            ) : null}
            {standardPrice && listing?.attributes?.price?.amount ? (
              <span className={css.offerPrice}>
                {formatWholeDollars(listing.attributes.price.amount / 100, currency)}
              </span>
            ) : (
              priceMessage
            )}
          </div>
        ) : null}
      </div>
    </NamedLink>
  );

  return actionSlot ? (
    <div className={classNames(css.withAction, className)}>
      {card}
      <div className={css.actionSlot}>{actionSlot}</div>
    </div>
  ) : (
    card
  );
};

export default ListingCard;
