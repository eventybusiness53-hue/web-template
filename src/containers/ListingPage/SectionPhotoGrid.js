import React, { useState } from 'react';
import classNames from 'classnames';

import { FormattedMessage, useIntl } from '../../util/reactIntl';
import { Modal, ResponsiveImage } from '../../components';

import ImageCarousel from './ImageCarousel/ImageCarousel';

import css from './SectionPhotoGrid.module.css';

const VARIANTS = ['scaled-medium', 'scaled-large', 'scaled-xlarge'];
const BUTTON_ID = 'ListingPage.showAllPhotos';

/**
 * Desktop photo grid: one large photo and up to four smaller ones, with "Show all photos"
 * opening a full-screen carousel. Layouts with fewer photos collapse gracefully.
 *
 * @param {Object} props
 * @param {Object} props.listing listing with images
 * @param {Function} props.onManageDisableScrolling
 * @param {string} [props.className]
 */
const SectionPhotoGrid = props => {
  const { listing, onManageDisableScrolling, className } = props;
  const intl = useIntl();
  const [open, setOpen] = useState(false);
  const images = listing?.images || [];
  if (images.length === 0) {
    return null;
  }
  const shown = images.slice(0, 5);
  const title = listing?.attributes?.title || '';
  const layoutClass = css[`count${Math.min(shown.length, 5)}`];

  return (
    <section className={classNames(css.root, className)} data-testid="photo-grid">
      <div className={classNames(css.grid, layoutClass)}>
        {shown.map((image, i) => (
          <button
            key={image.id.uuid}
            type="button"
            className={classNames(css.cell, { [css.first]: i === 0 })}
            onClick={() => setOpen(true)}
            aria-label={intl.formatMessage(
              { id: 'SectionPhotoGrid.openPhoto' },
              { n: i + 1, title }
            )}
          >
            <ResponsiveImage
              rootClassName={css.image}
              alt={i === 0 ? title : ''}
              image={image}
              variants={VARIANTS}
              sizes={
                i === 0 ? '(max-width: 1440px) 50vw, 720px' : '(max-width: 1440px) 25vw, 360px'
              }
            />
          </button>
        ))}
      </div>
      {images.length > 1 ? (
        <button id={BUTTON_ID} type="button" className={css.showAll} onClick={() => setOpen(true)}>
          <svg className={css.showAllIcon} viewBox="0 0 16 16" aria-hidden="true">
            <path d="M2 2h3v3H2zM6.5 2h3v3h-3zM11 2h3v3h-3zM2 6.5h3v3H2zM6.5 6.5h3v3h-3zM11 6.5h3v3h-3zM2 11h3v3H2zM6.5 11h3v3h-3zM11 11h3v3h-3z" />
          </svg>
          <FormattedMessage id="SectionPhotoGrid.showAll" values={{ count: images.length }} />
        </button>
      ) : null}
      <Modal
        id="ListingPage.photoGridCarousel"
        scrollLayerClassName={css.modalScrollLayer}
        containerClassName={css.modalContainer}
        lightCloseButton
        isOpen={open}
        onClose={() => setOpen(false)}
        usePortal
        onManageDisableScrolling={onManageDisableScrolling}
        focusElementId={BUTTON_ID}
      >
        {open ? (
          <ImageCarousel
            images={images}
            imageVariants={['scaled-small', 'scaled-medium', 'scaled-large', 'scaled-xlarge']}
          />
        ) : null}
      </Modal>
    </section>
  );
};

export default SectionPhotoGrid;
