import React from 'react';
import '@testing-library/jest-dom';

import { fakeIntl } from '../../../../util/testData';
import { renderWithProviders as render, testingLibrary } from '../../../../util/testHelpers';

import EditListingPricingForm from './EditListingPricingForm';

const { screen, userEvent, fireEvent } = testingLibrary;

const noop = () => null;

describe('EditListingDeliveryForm', () => {
  it('Check that price can be given and submit button activates', async () => {
    const user = userEvent.setup();
    const saveActionMsg = 'Save price';
    render(
      <EditListingPricingForm
        intl={fakeIntl}
        dispatch={noop}
        onSubmit={v => v}
        marketplaceCurrency="USD"
        unitType="day"
        listingMinimumPriceSubUnits={0}
        saveActionMsg={saveActionMsg}
        updated={false}
        updateInProgress={false}
        disabled={false}
        ready={false}
      />
    );

    // Test that save button is disabled at first
    expect(screen.getByRole('button', { name: saveActionMsg })).toBeDisabled();

    // Fill mandatory attributes
    const price = 'EditListingPricingForm.pricePerProduct';
    await user.type(screen.getByRole('textbox', { name: price }), '10');

    // Test that save button is enabled
    expect(screen.getByRole('button', { name: saveActionMsg })).toBeEnabled();
  });
});

describe('OfferSavingHint', () => {
  const { OfferSavingHint } = require('./EditListingPricingForm');
  const { renderWithProviders } = require('../../../../util/testHelpers');
  const { Money } = require('../../../../util/sdkLoader').types;

  it('shows the saving against the usual price', () => {
    const { getByText } = renderWithProviders(
      <OfferSavingHint price={new Money(7000, 'AUD')} standardPrice={100} currency="AUD" />
    );
    expect(getByText('EditListingPricingForm.savingHint')).toBeInTheDocument();
  });

  it('warns when there is no saving and stays empty without a usual price', () => {
    const { getByText } = renderWithProviders(
      <OfferSavingHint price={new Money(12000, 'AUD')} standardPrice={100} currency="AUD" />
    );
    expect(getByText('EditListingPricingForm.noSavingHint')).toBeInTheDocument();
    const { container } = renderWithProviders(
      <OfferSavingHint price={new Money(12000, 'AUD')} currency="AUD" />
    );
    expect(container).toBeEmptyDOMElement();
  });
});
