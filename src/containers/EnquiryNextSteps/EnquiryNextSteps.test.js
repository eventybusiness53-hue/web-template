import React from 'react';
import '@testing-library/jest-dom';

import { renderWithProviders as render, testingLibrary } from '../../util/testHelpers';

import EnquiryNextSteps, { currentStep } from './EnquiryNextSteps';

const { screen } = testingLibrary;

const provider = { id: { uuid: 'venue' }, attributes: { profile: { displayName: 'Loft' } } };
const msg = sender => ({ sender: { id: { uuid: sender } } });

describe('EnquiryNextSteps', () => {
  it('moves on once the venue has replied', () => {
    expect(currentStep([msg('guest')], 'venue')).toEqual(1);
    expect(currentStep([msg('guest'), msg('venue')], 'venue')).toEqual(2);
    expect(currentStep(undefined, 'venue')).toEqual(1);
  });

  it('marks the waiting step as current', () => {
    render(<EnquiryNextSteps provider={provider} messages={[msg('guest')]} />);
    const steps = screen.getAllByRole('listitem');
    expect(steps).toHaveLength(3);
    expect(steps[1]).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('EnquiryNextSteps.replyText')).toBeInTheDocument();
  });
});
