import React from 'react';
import { Form as FinalForm } from 'react-final-form';

import { FormattedMessage, useIntl } from '../../util/reactIntl';
import { composeValidators, numberAtLeast, required } from '../../util/validators';

import { Form, FieldSelect, FieldTextInput, PrimaryButton } from '../../components';

import css from './VenueCalendarPage.module.css';

const toNumber = value => (value === '' || value == null ? undefined : Number(value));

/**
 * Form for publishing an offer on a chosen date. It copies the details of one of the
 * venue's existing listings and asks only for the offer price and the usual price.
 *
 * @component
 * @param {Object} props
 * @param {Array<Object>} props.baseListings the venue's listings to copy details from
 * @param {Function} props.onSubmit receives { baseListingId, offerPrice, standardPrice }
 * @param {boolean} props.inProgress
 * @param {Object?} props.error storable error from creating the draft
 * @param {string} props.currency e.g. AUD
 * @returns {JSX.Element}
 */
const CreateOfferForm = props => {
  const { baseListings, onSubmit, inProgress, error, currency } = props;
  const intl = useIntl();

  const requiredMessage = intl.formatMessage({ id: 'VenueCalendarPage.fieldRequired' });
  const positiveMessage = intl.formatMessage({ id: 'VenueCalendarPage.pricePositive' });

  const initialValues = { baseListingId: baseListings[0]?.id?.uuid };

  return (
    <FinalForm
      initialValues={initialValues}
      onSubmit={onSubmit}
      validate={values => {
        const offer = toNumber(values.offerPrice);
        const usual = toNumber(values.standardPrice);
        return usual != null && offer != null && usual <= offer
          ? {
              standardPrice: intl.formatMessage({ id: 'VenueCalendarPage.usualPriceHigher' }),
            }
          : {};
      }}
      render={({ handleSubmit, invalid, values }) => {
        const offer = toNumber(values.offerPrice);
        const usual = toNumber(values.standardPrice);
        const saving =
          offer > 0 && usual > offer ? Math.round(((usual - offer) / usual) * 100) : null;

        return (
          <Form className={css.createForm} onSubmit={handleSubmit}>
            <FieldSelect
              id="baseListingId"
              name="baseListingId"
              label={intl.formatMessage({ id: 'VenueCalendarPage.copyFromLabel' })}
              validate={required(requiredMessage)}
            >
              {baseListings.map(l => (
                <option key={l.id.uuid} value={l.id.uuid}>
                  {l.attributes.title}
                </option>
              ))}
            </FieldSelect>

            <div className={css.priceRow}>
              <FieldTextInput
                id="offerPrice"
                name="offerPrice"
                type="number"
                min="1"
                step="1"
                label={intl.formatMessage(
                  { id: 'VenueCalendarPage.offerPriceLabel' },
                  { currency }
                )}
                validate={composeValidators(
                  required(requiredMessage),
                  numberAtLeast(positiveMessage, 1)
                )}
              />
              <FieldTextInput
                id="standardPrice"
                name="standardPrice"
                type="number"
                min="1"
                step="1"
                label={intl.formatMessage(
                  { id: 'VenueCalendarPage.usualPriceLabel' },
                  { currency }
                )}
              />
            </div>

            {saving ? (
              <p className={css.savingPreview}>
                <FormattedMessage id="VenueCalendarPage.savingPreview" values={{ saving }} />
              </p>
            ) : null}

            {error ? (
              <p className={css.error} role="alert">
                <FormattedMessage id="VenueCalendarPage.createError" />
              </p>
            ) : null}

            <PrimaryButton type="submit" inProgress={inProgress} disabled={invalid || inProgress}>
              <FormattedMessage id="VenueCalendarPage.createOffer" />
            </PrimaryButton>
            <p className={css.helpText}>
              <FormattedMessage id="VenueCalendarPage.createHelp" />
            </p>
          </Form>
        );
      }}
    />
  );
};

export default CreateOfferForm;
