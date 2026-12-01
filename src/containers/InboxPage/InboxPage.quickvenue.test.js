import { matchesStatusFilter, waitingTime } from './InboxPage';

describe('Inbox enquiry helpers', () => {
  const now = new Date('2027-03-01T12:00:00Z');

  it('reports waiting time in minutes, hours or days', () => {
    expect(waitingTime(new Date('2027-03-01T11:20:00Z'), now)).toEqual({
      unit: 'minutes',
      value: 40,
    });
    expect(waitingTime(new Date('2027-03-01T06:00:00Z'), now)).toEqual({ unit: 'hours', value: 6 });
    expect(waitingTime(new Date('2027-02-25T12:00:00Z'), now)).toEqual({ unit: 'days', value: 4 });
    expect(waitingTime(undefined, now)).toBeNull();
  });

  it('filters enquiries by status', () => {
    const needsReply = { actionNeeded: true, isFinal: false };
    const inProgress = { actionNeeded: false, isFinal: false };
    const closed = { actionNeeded: false, isFinal: true };
    expect(matchesStatusFilter('needsReply', needsReply)).toBe(true);
    expect(matchesStatusFilter('needsReply', inProgress)).toBe(false);
    expect(matchesStatusFilter('inProgress', inProgress)).toBe(true);
    expect(matchesStatusFilter('closed', closed)).toBe(true);
    expect(matchesStatusFilter('all', closed)).toBe(true);
    expect(matchesStatusFilter('all', null)).toBe(false);
  });
});
