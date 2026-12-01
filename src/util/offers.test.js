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

describe('offer dates', () => {
  const { parseIsoDate, formatOfferDate, toIsoDate } = require('./offers');

  it('formats ISO dates and keeps free text as typed', () => {
    expect(formatOfferDate('2027-02-22')).toBe('Mon 22 Feb');
    expect(formatOfferDate('Sun 22 Feb')).toBe('Sun 22 Feb');
    expect(formatOfferDate(undefined)).toBeNull();
  });

  it('rejects impossible dates', () => {
    expect(parseIsoDate('2027-02-30')).toBeNull();
    expect(parseIsoDate('2027-03-13')).toEqual({ year: 2027, month: 3, day: 13, weekday: 6 });
  });

  it('builds ISO dates', () => {
    expect(toIsoDate(2027, 3, 5)).toBe('2027-03-05');
  });
});

describe('expired offers', () => {
  const { isOfferExpired, withoutExpiredOffers } = require('./offers');
  const l = (id, offer_date) => ({ id, attributes: { publicData: { offer_date } } });

  it('treats only past ISO offer dates as expired', () => {
    expect(isOfferExpired(l('a', '2027-02-28'), '2027-03-01')).toBe(true);
    expect(isOfferExpired(l('b', '2027-03-01'), '2027-03-01')).toBe(false);
    expect(isOfferExpired(l('c', 'Sun 22 Feb'), '2027-03-01')).toBe(false);
    expect(isOfferExpired(l('d'), '2027-03-01')).toBe(false);
  });

  it('filters expired offers and keeps venues without offers', () => {
    const result = withoutExpiredOffers(
      [l('past', '2027-01-01'), l('plain'), l('soon', '2027-04-01')],
      '2027-03-01'
    );
    expect(result.map(x => x.id)).toEqual(['plain', 'soon']);
  });
});

describe('offer month', () => {
  const { offerMonthFromIso, withOfferMonth, withoutAutoListingFields } = require('./offers');
  it('derives the month number from the offer date', () => {
    expect(offerMonthFromIso('2027-02-22')).toEqual(202702);
    expect(offerMonthFromIso('nope')).toBeNull();
  });
  it('sets or clears offer_month only when offer_date is saved', () => {
    expect(withOfferMonth({ offer_date: '2027-02-22', x: 1 })).toEqual({
      offer_date: '2027-02-22',
      x: 1,
      offer_month: 202702,
    });
    expect(withOfferMonth({ offer_date: null })).toEqual({ offer_date: null, offer_month: null });
    expect(withOfferMonth({ x: 1 })).toEqual({ x: 1 });
  });
  it('hides the automatic field from configs', () => {
    expect(withoutAutoListingFields([{ key: 'offer_month' }, { key: 'a' }])).toEqual([
      { key: 'a' },
    ]);
  });
});
