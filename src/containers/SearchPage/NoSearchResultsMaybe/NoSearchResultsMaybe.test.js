import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../../util/testHelpers';

import NoSearchResultsMaybe from './NoSearchResultsMaybe';

const { screen, userEvent } = testingLibrary;

const base = {
  listingsAreLoaded: true,
  totalItems: 0,
  location: { search: '' },
  resetAll: jest.fn(),
  showCreateListingsLink: false,
};

describe('NoSearchResultsMaybe', () => {
  it('stays hidden when there are results to show', () => {
    const { container } = render(
      <NoSearchResultsMaybe {...base} totalItems={4} visibleItems={4} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('shows when every result was a past offer', () => {
    render(<NoSearchResultsMaybe {...base} totalItems={2} visibleItems={0} />);
    expect(screen.getByText('NoSearchResultsMaybe.title')).toBeInTheDocument();
  });

  it('offers to show all venues when "Date offers only" found nothing', async () => {
    const resetAll = jest.fn();
    render(
      <NoSearchResultsMaybe
        {...base}
        resetAll={resetAll}
        location={{ search: '?pub_standard_price=1,100000000' }}
      />
    );
    expect(screen.getByText('NoSearchResultsMaybe.titleOffers')).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: 'NoSearchResultsMaybe.showAllVenues' })
    );
    expect(resetAll).toHaveBeenCalled();
    expect(screen.getByText('NoSearchResultsMaybe.occasionWedding')).toBeInTheDocument();
  });
});
