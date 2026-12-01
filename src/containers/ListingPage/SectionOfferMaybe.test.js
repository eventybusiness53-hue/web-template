import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';
import { types as sdkTypes } from '../../util/sdkLoader';

import SectionOfferMaybe from './SectionOfferMaybe';

const { screen } = testingLibrary;
const { Money } = sdkTypes;

const listing = publicData => ({
  attributes: { price: new Money(9800, 'AUD'), publicData },
});

describe('SectionOfferMaybe', () => {
  it('shows the date, the saving and the enquire-first note', () => {
    render(
      <SectionOfferMaybe listing={listing({ offer_date: 'Sun 22 Feb', standard_price: 140 })} />
    );
    expect(screen.getByText('Sun 22 Feb')).toBeInTheDocument();
    expect(screen.getByText('SectionOfferMaybe.save')).toBeInTheDocument();
    expect(screen.getByText('SectionOfferMaybe.note')).toBeInTheDocument();
  });

  it('renders nothing without an offer', () => {
    const { container } = render(<SectionOfferMaybe listing={listing({})} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows an ended notice for a past offer date', () => {
    render(
      <SectionOfferMaybe listing={listing({ offer_date: '2001-01-05', standard_price: 140 })} />
    );
    expect(screen.getByText('SectionOfferMaybe.expiredTitle')).toBeInTheDocument();
    expect(screen.queryByText('SectionOfferMaybe.save')).not.toBeInTheDocument();
  });
});
