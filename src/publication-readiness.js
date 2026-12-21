import './publication-readiness.css';

// A generic company homepage is not a working article destination.
function removeUnfinishedArticleLinks() {
  document.querySelectorAll('.insight-entry a, .home-thinking a').forEach(link => {
    const url = new URL(link.href, location.href);
    if (url.hostname === 'www.ourbrandship.com' && url.pathname === '/') link.remove();
  });
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', removeUnfinishedArticleLinks, { once: true });
} else removeUnfinishedArticleLinks();
