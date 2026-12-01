import React, { useEffect, useRef, useState } from 'react';
import classNames from 'classnames';

import { FormattedMessage, useIntl } from '../../util/reactIntl';

import css from './ShareListingButton.module.css';

const COPIED_MS = 2500;

/**
 * Share a venue: the device's share sheet where there is one (phones), otherwise the
 * link is copied. Shows "Link copied" for a moment after copying.
 *
 * @param {Object} props
 * @param {string} props.title venue title, used as the share title
 * @param {string} [props.url] defaults to the current page
 * @param {string} [props.className]
 */
const ShareListingButton = props => {
  const { title, url, className } = props;
  const intl = useIntl();
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onShare = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = url || window.location.href;
    const text = intl.formatMessage({ id: 'ShareListingButton.text' }, { title });
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch (e) {
        if (e?.name === 'AbortError') return; // closed the share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), COPIED_MS);
    } catch (e) {
      window.prompt(intl.formatMessage({ id: 'ShareListingButton.copyPrompt' }), shareUrl);
    }
  };

  return (
    <button type="button" className={classNames(css.root, className)} onClick={onShare}>
      <svg className={css.icon} viewBox="0 0 20 20" aria-hidden="true">
        <path
          d="M10 13V3m0 0L6.5 6.5M10 3l3.5 3.5M4 11v5a1 1 0 001 1h10a1 1 0 001-1v-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span aria-live="polite">
        <FormattedMessage id={copied ? 'ShareListingButton.copied' : 'ShareListingButton.share'} />
      </span>
    </button>
  );
};

export default ShareListingButton;
