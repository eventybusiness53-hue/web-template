import { validateOfferDate } from './FieldOfferDate';

describe('validateOfferDate', () => {
  const messages = { required: 'req', format: 'fmt', past: 'past' };
  const today = '2027-03-01';

  it('allows an empty optional date and asks for a required one', () => {
    expect(validateOfferDate(messages, false, today)('')).toBeUndefined();
    expect(validateOfferDate(messages, true, today)('')).toEqual('req');
  });

  it('checks the format and rejects past dates', () => {
    expect(validateOfferDate(messages, false, today)('1/3/2027')).toEqual('fmt');
    expect(validateOfferDate(messages, false, today)('2027-02-28')).toEqual('past');
    expect(validateOfferDate(messages, false, today)('2027-03-01')).toBeUndefined();
  });
});
