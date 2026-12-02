import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../../util/testHelpers';

import QuickReplies from './QuickReplies';

const { screen, userEvent } = testingLibrary;

describe('QuickReplies', () => {
  it('puts a reply in the message box and offers to save new text', async () => {
    const onPick = jest.fn();
    const onSave = jest.fn();
    const onRemove = jest.fn();
    render(
      <QuickReplies
        saved={[{ id: 'a', text: 'Our own reply' }]}
        onPick={onPick}
        onSave={onSave}
        onRemove={onRemove}
        currentText="Something new"
      />
    );
    await userEvent.click(screen.getByText('Our own reply'));
    expect(onPick).toHaveBeenCalledWith('Our own reply');
    await userEvent.click(screen.getByText('QuickReplies.default.availableLabel'));
    expect(onPick).toHaveBeenLastCalledWith('QuickReplies.default.available');
    await userEvent.click(screen.getByText('QuickReplies.saveCurrent'));
    expect(onSave).toHaveBeenCalledWith('Something new');
    await userEvent.click(screen.getByRole('button', { name: 'QuickReplies.remove' }));
    expect(onRemove).toHaveBeenCalledWith('a');
  });

  it('does not offer to save an empty or already saved message', () => {
    render(
      <QuickReplies
        saved={[{ id: 'a', text: 'Hi' }]}
        onPick={() => {}}
        onSave={() => {}}
        currentText="Hi"
      />
    );
    expect(screen.queryByText('QuickReplies.saveCurrent')).not.toBeInTheDocument();
  });
});
