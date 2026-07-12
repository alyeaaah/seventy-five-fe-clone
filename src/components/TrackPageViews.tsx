import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ReactGA from 'react-ga4';

const TrackPageViews = () => {
  const location = useLocation();

  useEffect(() => {
    // Send a pageview event whenever the URL path changes
    ReactGA.send({
      hitType: 'pageview',
      page: location.pathname + location.search
    }); //
  }, [location]);

  return null;
};

export default TrackPageViews;
