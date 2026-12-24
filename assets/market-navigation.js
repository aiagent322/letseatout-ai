const marketHeader = document.querySelector('header:has(.market-navigation)');

if (marketHeader) {
  const syncStickyHeaderHeight = () => {
    const height = Math.ceil(marketHeader.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--sticky-header-height', `${height}px`);
  };

  syncStickyHeaderHeight();
  if ('ResizeObserver' in window) {
    new ResizeObserver(syncStickyHeaderHeight).observe(marketHeader);
  }

  const currentMarket = marketHeader.querySelector('[aria-current="page"]');
  if (currentMarket) {
    const row = currentMarket.parentElement;
    const rowBounds = row.getBoundingClientRect();
    const linkBounds = currentMarket.getBoundingClientRect();
    if (linkBounds.right > rowBounds.right) {
      row.scrollLeft += linkBounds.right - rowBounds.right;
    }
  }
}

// Public editorial stars are optional; no consumer-facing editing controls.
// Read the market's own DATA at DOM ready and leave cards unchanged on errors.
document.addEventListener('DOMContentLoaded',()=>{
  for(const el of document.querySelectorAll('.hero-promise, .hero-sub')) {
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while(walker.nextNode())walker.currentNode.textContent=walker.currentNode.textContent.replace(/\bNo reviews\b/gi,'No consumer reviews');
  }
  if(typeof DATA!=='undefined' && Array.isArray(DATA) && document.getElementById('listingGrid')) {
    import('/assets/editorial-ratings.mjs').then(m=>m.init(DATA)).catch(()=>{});
  }
});

