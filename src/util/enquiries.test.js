import { buildEnquirySummary, composeEnquiryMessage, pickEnquiryDetails } from './enquiries';

describe('enquiry details', () => {
  it('keeps only valid details', () => {
    expect(pickEnquiryDetails({ guests: '80', budget: '8000.4', dateFlexible: 'yes' })).toEqual({
      guests: 80,
      budget: 8000,
      dateFlexible: true,
    });
    expect(pickEnquiryDetails({ guests: '0', budget: 'abc' })).toEqual({});
    expect(pickEnquiryDetails({ dateFlexible: 'no' })).toEqual({ dateFlexible: false });
  });

  it('puts the summary above the message', () => {
    expect(composeEnquiryMessage('Guests: 80', ' Hello ')).toBe('Guests: 80\n\nHello');
    expect(composeEnquiryMessage('', ' Hello ')).toBe('Hello');
  });
});

describe('buildEnquirySummary', () => {
  const intl = {
    formatMessage: ({ id }, values) => `${id.split('.').pop()}:${Object.values(values)[0]}`,
    formatNumber: n => `$${n}`,
  };

  it('joins the details that were given', () => {
    expect(buildEnquirySummary(intl, { guests: 80, budget: 8000, dateFlexible: false })).toEqual(
      'summaryGuests:80 · summaryBudget:$8000 · summaryFlexible:no'
    );
  });

  it('is empty without details', () => {
    expect(buildEnquirySummary(intl, {})).toEqual('');
    expect(buildEnquirySummary(intl, undefined)).toEqual('');
  });
});
