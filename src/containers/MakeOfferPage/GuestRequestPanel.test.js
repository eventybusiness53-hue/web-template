import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';

import GuestRequestPanel from './GuestRequestPanel';

const { screen } = testingLibrary;

describe('GuestRequestPanel', () => {
  it('shows the guest details and the budget per guest', () => {
    render(
      <GuestRequestPanel
        details={{ guests: 80, budget: 8000, dateFlexible: true }}
        offerDate="2027-02-22"
        currency="AUD"
      />
    );
    expect(screen.getByText('MakeOfferPage.guestRequestHeading')).toBeInTheDocument();
    expect(screen.getByText('80')).toBeInTheDocument();
    expect(screen.getByText('MakeOfferPage.guestRequestPerHead')).toBeInTheDocument();
    expect(screen.getByText('MakeOfferPage.guestRequestFlexibleHint')).toBeInTheDocument();
  });

  it('renders nothing without details', () => {
    const { container } = render(<GuestRequestPanel currency="AUD" />);
    expect(container).toBeEmptyDOMElement();
  });
});
