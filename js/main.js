
document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const searchInput = document.getElementById('searchInput');
  const cardsGrid = document.getElementById('cardsGrid');
  const cards = cardsGrid.querySelectorAll('.card');
  const tabs = document.querySelectorAll('.tabs__item');
  const noResults = document.getElementById('noResults');
  const loadMoreBtn = document.getElementById('loadMore');
  
  // State
  let currentCategory = 'all';
  let currentSearchTerm = '';
  let isExpanded = false; // Track if "Load more" was clicked
  
  // Constants
  const MAX_VISIBLE_CARDS = 9;
  
  /**
   * Filter cards based on current category and search term
   * Shows first 9 matching cards, hides the rest (unless expanded)
   */
  function filterCards() {
    let matchingCards = [];
    
    // First pass: find all cards that match current filters
    cards.forEach(card => {
      const cardCategory = card.dataset.category;
      const cardTitle = card.querySelector('.card__title').textContent.toLowerCase();
      const cardAuthor = card.querySelector('.card__author').textContent.toLowerCase();
      
      // Check category match
      const categoryMatch = currentCategory === 'all' || cardCategory === currentCategory;
      
      // Check search match (search in title and author)
      const searchMatch = currentSearchTerm === '' || 
        cardTitle.includes(currentSearchTerm) || 
        cardAuthor.includes(currentSearchTerm);
      
      if (categoryMatch && searchMatch) {
        matchingCards.push(card);
      }
    });
    
    // Second pass: show/hide cards based on matching results and limit
    let visibleCount = 0;
    
    cards.forEach(card => {
      const matchIndex = matchingCards.indexOf(card);
      
      if (matchIndex === -1) {
        // Card doesn't match filters - hide it
        card.classList.add('card--hidden');
      } else if (matchIndex < MAX_VISIBLE_CARDS || isExpanded) {
        // Card matches and is within limit (or expanded) - show it
        card.classList.remove('card--hidden');
        visibleCount++;
      } else {
        // Card matches but exceeds limit - hide it
        card.classList.add('card--hidden');
      }
    });
    
    // Show/hide no results message
    noResults.style.display = matchingCards.length === 0 ? 'block' : 'none';
    
    // Update tab counts
    updateTabCounts();
    
    // Update load more button
    updateLoadMoreButton(matchingCards.length);
  }
  
  /**
   * Update the count numbers on tabs based on current search
   */
  function updateTabCounts() {
    const categoryCounts = {
      all: 0,
      marketing: 0,
      management: 0,
      hr: 0,
      design: 0,
      development: 0
    };
    
    cards.forEach(card => {
      const cardCategory = card.dataset.category;
      const cardTitle = card.querySelector('.card__title').textContent.toLowerCase();
      const cardAuthor = card.querySelector('.card__author').textContent.toLowerCase();
      
      // Check search match
      const searchMatch = currentSearchTerm === '' || 
        cardTitle.includes(currentSearchTerm) || 
        cardAuthor.includes(currentSearchTerm);
      
      if (searchMatch) {
        categoryCounts.all++;
        categoryCounts[cardCategory]++;
      }
    });
    
    tabs.forEach(tab => {
      const category = tab.dataset.category;
      const countElement = tab.querySelector('.tabs__count');
      if (countElement && categoryCounts[category] !== undefined) {
        countElement.textContent = categoryCounts[category];
      }
    });
  }
  
  /**
   * Update Load More button visibility
   * @param {number} totalMatchingCards - Total number of cards matching current filters
   */
  function updateLoadMoreButton(totalMatchingCards) {
    if (!loadMoreBtn) return;
    
    // Show button only if there are more cards to show and not expanded
    if (!isExpanded && totalMatchingCards > MAX_VISIBLE_CARDS) {
      loadMoreBtn.style.display = 'flex';
    } else {
      loadMoreBtn.style.display = 'none';
    }
  }
  
  /**
   * Handle Load More button click
   */
  function handleLoadMore() {
    isExpanded = true;
    filterCards();
  }
  
  /**
   * Handle tab click
   */
  function handleTabClick(e) {
    const tab = e.currentTarget;
    
    // Update active state
    tabs.forEach(t => t.classList.remove('tabs__item--active'));
    tab.classList.add('tabs__item--active');
    
    // Update current category
    currentCategory = tab.dataset.category;
    
    // Reset expanded state when changing category
    isExpanded = false;
    
    // Filter cards
    filterCards();
  }
  
  /**
   * Handle search input
   */
  function handleSearchInput(e) {
    currentSearchTerm = e.target.value.toLowerCase().trim();
    
    // Reset expanded state when searching
    isExpanded = false;
    
    filterCards();
  }
  
  /**
   * Debounce function for search optimization
   */
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
  
  // Event Listeners
  tabs.forEach(tab => {
    tab.addEventListener('click', handleTabClick);
  });
  
  // Debounced search for better performance
  searchInput.addEventListener('input', debounce(handleSearchInput, 150));
  
  // Load more button
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', handleLoadMore);
  }
  
  // Initialize - apply initial filtering
  filterCards();
});
