import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';

import ShareListingButton from './ShareListingButton';

const { screen, userEvent, waitFor } = testingLibrary;

describe('ShareListingButton', () => {
  afterEach(() => {
    delete navigator.share;
  });

  it('copies the link when there is no share sheet', async () => {
    const writeText = jest.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<ShareListingButton title="Loft" url="https://example.com/l/loft/1" />);
    await userEvent.click(screen.getByRole('button'));
    expect(writeText).toHaveBeenCalledWith('https://example.com/l/loft/1');
    await waitFor(() => expect(screen.getByText('ShareListingButton.copied')).toBeInTheDocument());
  });

  it('uses the share sheet when there is one', async () => {
    navigator.share = jest.fn(() => Promise.resolve());
    render(<ShareListingButton title="Loft" url="https://example.com/l/loft/1" />);
    await userEvent.click(screen.getByRole('button'));
    expect(navigator.share).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Loft', url: 'https://example.com/l/loft/1' })
    );
  });
});
