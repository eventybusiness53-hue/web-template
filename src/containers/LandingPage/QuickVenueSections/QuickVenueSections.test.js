import { withQuickVenueSections } from './QuickVenueSections';

describe('withQuickVenueSections', () => {
  it('replaces a leading Console hero and adds how-it-works and venue-owner sections', () => {
    const data = {
      sections: [
        { sectionType: 'hero', sectionId: 'hero', title: { content: 'Hi' } },
        { sectionType: 'listings', sectionId: 'featured' },
        { sectionType: 'columns', sectionId: 'cities' },
      ],
    };
    const result = withQuickVenueSections(data);
    expect(result.sections.map(s => s.sectionType)).toEqual([
      'quickvenueCategories',
      'quickvenueHero',
      'quickvenueUpcomingOffers',
      'quickvenueOffersGrid',
      'quickvenueOccasions',
      'listings',
      'quickvenueHowItWorks',
      'columns',
      'quickvenueVenueOwners',
    ]);
    expect(result.sections[1].title).toEqual({ content: 'Hi' });
  });

  it('prepends the hero when Console has none and respects existing section IDs', () => {
    const data = {
      sections: [
        { sectionType: 'columns', sectionId: 'how-it-works' },
        { sectionType: 'features', sectionId: 'for-venues' },
      ],
    };
    const types = withQuickVenueSections(data).sections.map(s => s.sectionType);
    expect(types).toEqual([
      'quickvenueCategories',
      'quickvenueHero',
      'quickvenueUpcomingOffers',
      'quickvenueOffersGrid',
      'quickvenueOccasions',
      'columns',
      'features',
    ]);
  });

  it('leaves missing page data untouched', () => {
    expect(withQuickVenueSections(undefined)).toBeUndefined();
    expect(withQuickVenueSections({ meta: {} })).toEqual({ meta: {} });
  });
});
