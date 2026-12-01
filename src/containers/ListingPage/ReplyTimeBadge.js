import React from 'react';

import { FormattedMessage } from '../../util/reactIntl';
import { getReplyTime, replyTimeBucket } from '../../util/replyTime';

import css from './ReplyTimeBadge.module.css';

/**
 * "Usually replies within …" for a venue, measured from its recent enquiries.
 * Renders nothing until the venue has enough replied enquiries.
 *
 * @param {Object} props
 * @param {Object} props.author API user entity (the listing's author)
 */
const ReplyTimeBadge = ({ author }) => {
  const replyTime = getReplyTime(author);
  const bucket = replyTime ? replyTimeBucket(replyTime.hours) : null;
  if (!bucket) return null;
  return (
    <p className={css.root}>
      <span className={css.dot} aria-hidden="true" />
      <FormattedMessage id="ReplyTimeBadge.text" values={{ bucket }} />
    </p>
  );
};

export default ReplyTimeBadge;
