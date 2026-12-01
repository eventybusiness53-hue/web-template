import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';

import { VenueInsightsPageComponent } from './VenueInsightsPage';

const { screen } = testingLibrary;

const enquiry = (id, listingTitle, details) => ({
  id: { uuid: id },
  attributes: { createdAt: new Date(), protectedData: { quickvenueEnquiry: details } },
  listing: { id: { uuid: `l-${listingTitle}` }, attributes: { title: listingTitle } },
});

describe('VenueInsightsPage', () => {
  it('shows enquiry insights from real data', () => {
    render(
      <VenueInsightsPageComponent
        listings={[]}
        transactions={[
          enquiry('1', 'Garden Room', { guests: 80, dateFlexible: true }),
          enquiry('2', 'Garden Room', { guests: 60, dateFlexible: false }),
        ]}
        totalEnquiries={2}
        fetchInProgress={false}
        listingsError={null}
        enquiriesError={null}
        scrollingDisabled={false}
      />
    );
    expect(screen.getByText('70')).toBeInTheDocument(); // average group size
    expect(screen.getByText('50%')).toBeInTheDocument(); // flexible on date
    expect(screen.getByText('Garden Room')).toBeInTheDocument();
  });

  it('handles a venue with no enquiries yet', () => {
    render(
      <VenueInsightsPageComponent
        listings={[]}
        transactions={[]}
        totalEnquiries={0}
        fetchInProgress={false}
        listingsError={null}
        enquiriesError={null}
        scrollingDisabled={false}
      />
    );
    expect(screen.getByText('VenueInsightsPage.noEnquiries')).toBeInTheDocument();
  });
});
