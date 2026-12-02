import React from 'react';
import classNames from 'classnames';

import { useIntl } from '../../util/reactIntl';
import * as validators from '../../util/validators';
import { FieldSelect, FieldTextInput } from '../../components';

import { readSearchGuests } from './searchGuests';

import css from './EnquiryDetailsFields.module.css';

/**
 * QuickVenue's event details (guests, budget, flexible date). Used inside a Final Form,
 * both on the enquiry checkout and on the request-a-quote form.
 *
 * @param {Object} props
 * @param {string} [props.formId]
 * @param {string} [props.className]
 * @param {boolean} [props.guestsRequired] default true
 */
const EnquiryDetailsFields = props => {
  const { formId, className, guestsRequired = true } = props;
  const intl = useIntl();
  const id = name => (formId ? `${formId}.${name}` : name);
  const guestsMessage = intl.formatMessage({
    id: 'CheckoutPageWithInquiryProcess.guestsRequired',
  });
  const guestsValidate = guestsRequired
    ? validators.composeValidators(
        validators.required(guestsMessage),
        validators.numberAtLeast(guestsMessage, 1)
      )
    : undefined;

  return (
    <div className={classNames(css.root, className)}>
      <FieldTextInput
        id={id('guests')}
        name="guests"
        type="number"
        min="1"
        step="1"
        inputMode="numeric"
        label={intl.formatMessage({ id: 'CheckoutPageWithInquiryProcess.guestsLabel' })}
        placeholder="80"
        initialValue={readSearchGuests()}
        validate={guestsValidate}
      />
      <FieldTextInput
        id={id('budget')}
        name="budget"
        type="number"
        min="1"
        step="1"
        inputMode="numeric"
        label={intl.formatMessage({ id: 'CheckoutPageWithInquiryProcess.budgetLabel' })}
        placeholder="8000"
      />
      <FieldSelect
        id={id('dateFlexible')}
        name="dateFlexible"
        label={intl.formatMessage({ id: 'CheckoutPageWithInquiryProcess.flexibleLabel' })}
      >
        <option value="">
          {intl.formatMessage({ id: 'CheckoutPageWithInquiryProcess.flexiblePlaceholder' })}
        </option>
        <option value="no">
          {intl.formatMessage({ id: 'CheckoutPageWithInquiryProcess.flexibleNo' })}
        </option>
        <option value="yes">
          {intl.formatMessage({ id: 'CheckoutPageWithInquiryProcess.flexibleYes' })}
        </option>
      </FieldSelect>
    </div>
  );
};

export default EnquiryDetailsFields;
