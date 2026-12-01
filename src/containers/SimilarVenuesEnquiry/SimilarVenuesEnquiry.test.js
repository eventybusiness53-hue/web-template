import React from 'react';
import '@testing-library/jest-dom';

import { fakeIntl } from '../../util/testData';
import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';

import SimilarVenuesEnquiry from './SimilarVenuesEnquiry';

const { screen, waitFor, userEvent } = testingLibrary;

const venue = (id, title, author) => ({
  id: { uuid: id },
  type: 'listing',
  author: { id: { uuid: author } },
  images: [],
  attributes: {
    title,
    publicData: { offer_date: '2099-02-20', transactionProcessAlias: 'default-inquiry/release-1' },
  },
});

jest.mock('./SimilarVenuesEnquiry.duck', () => ({
  fetchSimilarVenueCandidates: () => () =>
    Promise.resolve({
      payload: [
        venue('v1', 'Harbour Loft', 'o1'),
        venue('v2', 'Garden Room', 'o2'),
        venue('mine', 'Same Owner Hall', 'owner'),
      ],
    }),
  sendSimilarEnquiries: ({ listings }) => () =>
    Promise.resolve({
      payload: {
        sent: listings.map(l => ({ listingId: l.id.uuid, transactionId: `tx-${l.id.uuid}` })),
        failed: [],
      },
    }),
}));

describe('SimilarVenuesEnquiry', () => {
  const props = {
    listing: venue('current', 'Rooftop', 'owner'),
    provider: { id: { uuid: 'owner' } },
    protectedData: { inquiryMessage: 'Hi there' },
    config: { listing: { listingTypes: [] } },
    intl: fakeIntl,
  };

  it('lists similar venues from other owners and sends to the ticked ones', async () => {
    render(<SimilarVenuesEnquiry {...props} />);
    await waitFor(() => expect(screen.getByText('Harbour Loft')).toBeInTheDocument());
    expect(screen.getByText('Garden Room')).toBeInTheDocument();
    expect(screen.queryByText('Same Owner Hall')).not.toBeInTheDocument();

    await userEvent.click(screen.getByLabelText(/Garden Room/));
    await userEvent.click(screen.getByRole('button', { name: 'SimilarVenuesEnquiry.send' }));

    await waitFor(() =>
      expect(screen.getByText('SimilarVenuesEnquiry.sentHeading')).toBeInTheDocument()
    );
    expect(screen.getByRole('link', { name: 'Harbour Loft' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Garden Room' })).not.toBeInTheDocument();
  });

  it('renders nothing without an enquiry message', () => {
    const { container } = render(<SimilarVenuesEnquiry {...props} protectedData={{}} />);
    expect(container).toBeEmptyDOMElement();
  });
});
