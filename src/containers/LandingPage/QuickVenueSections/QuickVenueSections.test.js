import { findCapacityField, withQuickVenueSections } from './QuickVenueSections';

describe('withQuickVenueSections', () => {
  it('uses the QuickVenue home page sections in place of the Console ones', () => {
    const data = {
      meta: { pageTitle: 'QuickVenue' },
      sections: [
        { sectionType: 'hero', sectionId: 'hero' },
        { sectionType: 'columns', sectionId: 'why' },
      ],
    };
    const result = withQuickVenueSections(data);
    expect(result.meta).toEqual({ pageTitle: 'QuickVenue' });
    expect(result.sections.map(s => s.sectionType)).toEqual([
      'quickvenueSearch',
      'quickvenueCategories',
      'quickvenueHero',
      'quickvenueUpcomingOffers',
      'quickvenueOffersGrid',
      'quickvenueOccasions',
      'quickvenueHowItWorks',
      'quickvenueVenueOwners',
    ]);
  });

  it('leaves missing page data untouched', () => {
    expect(withQuickVenueSections(undefined)).toBeUndefined();
    expect(withQuickVenueSections({ meta: {} })).toEqual({ meta: {} });
  });
});

describe('findCapacityField', () => {
  it('finds a searchable capacity field', () => {
    const field = { key: 'max_guests', schemaType: 'long', filterConfig: { indexForSearch: true } };
    expect(findCapacityField([{ key: 'other' }, field])).toBe(field);
    expect(findCapacityField([{ ...field, filterConfig: {} }])).toBeNull();
    expect(findCapacityField(undefined)).toBeNull();
  });
});
