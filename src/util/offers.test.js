import { types as sdkTypes } from './sdkLoader';
import { getOfferDetails, formatWholeDollars } from './offers';

const { Money } = sdkTypes;
const listingWith = (amount, publicData) => ({
  attributes: { price: amount == null ? null : new Money(amount, 'AUD'), publicData },
});

describe('offers', () => {
  it('rounds the saving percentage', () => {
    expect(getOfferDetails(listingWith(7350, { standard_price: 98 })).savingPercent).toBe(25);
  });

  it('ignores missing prices and non-numeric standard prices', () => {
    expect(getOfferDetails(listingWith(null, { standard_price: 140 })).savingPercent).toBeNull();
    expect(getOfferDetails(listingWith(9800, { standard_price: 'abc' })).standardPrice).toBeNull();
  });

  it('formats whole dollars', () => {
    expect(formatWholeDollars(7350)).toBe('$7,350');
  });
});
