import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';

import QuickVenueFooter from './QuickVenueFooter';

const { screen } = testingLibrary;

describe('QuickVenueFooter', () => {
  it('shows the link columns, legal links and Console social links', () => {
    render(
      <QuickVenueFooter
        socialMediaLinks={[
          { link: { platform: 'instagram', url: 'https://instagram.com/quickvenue' } },
          { link: { platform: 'facebook' } },
        ]}
      />
    );
    expect(screen.getByText('QuickVenueFooter.guestsTitle')).toBeInTheDocument();
    expect(screen.getByText('QuickVenueFooter.venuesTitle')).toBeInTheDocument();
    expect(screen.getByText('Inner West').closest('a')).toHaveAttribute(
      'href',
      '/s?keywords=Inner%20West'
    );
    expect(screen.getAllByText('QuickVenueFooter.help.privacy')[0].closest('a')).toHaveAttribute(
      'href',
      '/privacy-policy'
    );
    // Only complete social links are shown
    expect(screen.getAllByRole('link', { name: /instagram/i })).toHaveLength(1);
    expect(screen.queryByRole('link', { name: /facebook/i })).not.toBeInTheDocument();
  });

  it('hides business details that are not set', () => {
    render(<QuickVenueFooter />);
    expect(screen.queryByText(/QuickVenueFooter.abn/)).not.toBeInTheDocument();
    expect(screen.queryByText('QuickVenueFooter.help.contact')).not.toBeInTheDocument();
    expect(screen.queryByText('QuickVenueFooter.newsletterLabel')).not.toBeInTheDocument();
  });
});
