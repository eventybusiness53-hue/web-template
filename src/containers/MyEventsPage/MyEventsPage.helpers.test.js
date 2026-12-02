import { eventSaving, eventStatus, splitEvents } from './MyEventsPage.helpers';
import { types as sdkTypes } from '../../util/sdkLoader';

const { Money } = sdkTypes;

describe('My events helpers', () => {
  it('maps process states to event statuses', () => {
    expect(eventStatus('free-inquiry')).toEqual('enquiry');
    expect(eventStatus('inquiry')).toEqual('enquiry');
    expect(eventStatus('offer-pending')).toEqual('quote');
    expect(eventStatus('accepted')).toEqual('booked');
    expect(eventStatus('purchased')).toEqual('booked');
    expect(eventStatus('completed')).toEqual('done');
    expect(eventStatus('reviewed-by-customer')).toEqual('done');
    expect(eventStatus('canceled')).toEqual('closed');
    expect(eventStatus('expired')).toEqual('closed');
  });

  it('works out the saving in whole dollars', () => {
    const listing = (usual, cents) => ({
      attributes: { price: new Money(cents, 'AUD'), publicData: { standard_price: usual } },
    });
    expect(eventSaving(listing(12000, 780000))).toEqual(4200);
    expect(eventSaving(listing(5000, 600000))).toBeNull();
    expect(eventSaving({ attributes: {} })).toBeNull();
  });

  it('splits upcoming and past events in date order', () => {
    const { upcoming, past } = splitEvents(
      [{ offerDate: '2027-03-01' }, { offerDate: '2027-01-01' }, {}, { offerDate: '2027-02-10' }],
      '2027-02-01'
    );
    expect(upcoming.map(e => e.offerDate)).toEqual(['2027-02-10', '2027-03-01', undefined]);
    expect(past.map(e => e.offerDate)).toEqual(['2027-01-01']);
  });
});
