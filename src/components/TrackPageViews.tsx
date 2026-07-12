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
    });
  }, [location]);

  useEffect(() => {
    const handleGlobalClick = (event: MouseEvent) => {
      // Only track actions on public pages (not admin or player portals)
      const isPublicPage = !location.pathname.startsWith('/admin') && !location.pathname.startsWith('/player');
      if (!isPublicPage) return;

      const target = event.target as HTMLElement;
      if (!target) return;

      // Find the closest clickable element (button, anchor link, or custom button role)
      const clickableElement = target.closest('a, button, [role="button"]') as HTMLElement | null;
      if (!clickableElement) return;

      // Ignore disabled elements
      if (clickableElement.hasAttribute('disabled') || clickableElement.classList.contains('disabled')) {
        return;
      }

      // Read custom GA attributes for direct override
      const customCategory = clickableElement.getAttribute('data-ga-category');
      const customAction = clickableElement.getAttribute('data-ga-action');
      const customLabel = clickableElement.getAttribute('data-ga-label');

      // Determine Category
      const category = customCategory || `Public Page: ${location.pathname}`;

      // Determine Action
      let action = customAction;
      if (!action) {
        const tagName = clickableElement.tagName.toLowerCase();
        action = tagName === 'a' ? 'Link Click' : 'Button Click';
      }

      // Determine Label
      let label = customLabel;
      if (!label) {
        const textContent = clickableElement.textContent?.trim() || '';
        const ariaLabel = clickableElement.getAttribute('aria-label') || '';
        const title = clickableElement.getAttribute('title') || '';
        const href = clickableElement.getAttribute('href') || '';

        label = textContent || ariaLabel || title || href || 'unlabeled';

        // Normalize spaces and line breaks
        label = label.replace(/\s+/g, ' ');

        // Truncate if too long (GA limits or UI display limits)
        if (label.length > 100) {
          label = label.substring(0, 97) + '...';
        }
      }

      // Send standard event track
      ReactGA.event({
        category,
        action,
        label,
      });
    };

    // Use capturing phase to intercept clicks even if propagation is stopped in bubble phase
    document.addEventListener('click', handleGlobalClick, { capture: true });
    return () => {
      document.removeEventListener('click', handleGlobalClick, { capture: true });
    };
  }, [location.pathname]);

  return null;
};

export default TrackPageViews;
