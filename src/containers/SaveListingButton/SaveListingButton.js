import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import classNames from 'classnames';

import { useIntl } from '../../util/reactIntl';
import { getSavedListingIds } from '../../util/savedListings';
import { toggleSavedListing } from '../../ducks/savedListings.duck';

import { NamedLink } from '../../components';

import css from './SaveListingButton.module.css';

const Heart = ({ filled }) => (
  <svg className={css.icon} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
      className={filled ? css.heartFilled : css.heartOutline}
    />
  </svg>
);

/**
 * Heart button that saves or unsaves a venue for the logged-in guest. Logged-out
 * visitors get a link to log in, and are brought back to this page afterwards.
 *
 * @component
 * @param {Object} props
 * @param {string} props.listingId listing UUID string
 * @param {string?} props.listingTitle used in the accessible label
 * @param {'overlay'|'inline'} [props.variant] overlay on a card photo, or inline with a label
 * @param {string?} props.className
 * @returns {JSX.Element}
 */
const SaveListingButton = props => {
  const { listingId, listingTitle, variant = 'overlay', className } = props;
  const intl = useIntl();
  const location = useLocation();
  const dispatch = useDispatch();
  const currentUser = useSelector(state => state.user.currentUser);
  const isToggling = useSelector(state => state.savedListings?.togglingIds?.includes(listingId));

  const isSaved = getSavedListingIds(currentUser).includes(listingId);
  const classes = classNames(css.root, css[variant], { [css.saved]: isSaved }, className);
  const label = intl.formatMessage(
    { id: isSaved ? 'SaveListingButton.unsave' : 'SaveListingButton.save' },
    { title: listingTitle || '' }
  );
  const visibleText =
    variant === 'inline'
      ? intl.formatMessage({
          id: isSaved ? 'SaveListingButton.saved' : 'SaveListingButton.saveShort',
        })
      : null;

  if (!currentUser?.id) {
    return (
      <NamedLink
        name="LoginPage"
        to={{ state: { from: `${location.pathname}${location.search}` } }}
        className={classes}
        title={label}
        aria-label={label}
      >
        <Heart filled={false} />
        {visibleText ? <span className={css.text}>{visibleText}</span> : null}
      </NamedLink>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      aria-pressed={isSaved}
      aria-label={label}
      title={label}
      disabled={isToggling}
      onClick={e => {
        // Cards are links: keep the click from opening the venue
        e.preventDefault();
        e.stopPropagation();
        dispatch(toggleSavedListing(listingId));
      }}
    >
      <Heart filled={isSaved} />
      {visibleText ? <span className={css.text}>{visibleText}</span> : null}
    </button>
  );
};

export default SaveListingButton;
