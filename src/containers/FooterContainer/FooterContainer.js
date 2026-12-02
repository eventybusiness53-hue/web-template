import React from 'react';

import { useConfiguration } from '../../context/configurationContext';

import QuickVenueFooter from './QuickVenueFooter';

/**
 * Site footer. QuickVenue uses its own footer layout; social media links are still taken
 * from the Console footer (Build > Content > Footer).
 */
const FooterComponent = () => {
  const { footer = {} } = useConfiguration();
  return <QuickVenueFooter socialMediaLinks={footer.socialMediaLinks || []} />;
};

export default FooterComponent;
