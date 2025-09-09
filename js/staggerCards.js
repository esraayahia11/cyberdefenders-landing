/**
 * Staggered scroll-reveal animation for feature cards
 * Respects prefers-reduced-motion and triggers once per page load
 */

(function() {
  'use strict';
  
  let hasAnimated = false;
  
  function initStaggerCards() {
    console.log('Initializing stagger cards...');
    
    // Check for reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      console.log('Reduced motion detected, showing all cards immediately');
      showAllCardsImmediately();
      return;
    }
    
    const section = document.querySelector('[data-section="why-cd"]');
    if (!section) {
      console.warn('StaggerCards: Section not found');
      return;
    }
    
    const cards = Array.from(section.querySelectorAll('.why-card'));
    if (cards.length === 0) {
      console.warn('StaggerCards: No cards found');
      return;
    }
    
    console.log('Found', cards.length, 'cards');
    cards.forEach((card, index) => {
      const cardText = card.textContent.trim().substring(0, 50);
      const cardPosition = card.closest('.why-grid-left') ? 'LEFT' : 'RIGHT';
      const cardOrder = card.closest('.why-grid-left') ? 
        (card === card.closest('.why-grid-left').querySelector('.why-card:first-child') ? 'TOP' : 'BOTTOM') :
        (card === card.closest('.why-grid-right').querySelector('.why-card:first-child') ? 'TOP' : 'BOTTOM');
      console.log(`Card ${index} (${cardPosition} ${cardOrder}):`, cardText + '...');
    });
    
    // Set initial hidden state
    setInitialState(cards);
    
    // Create mouse enter listener
    createMouseEnterListener(section, cards);
  }
  
  function setInitialState(cards) {
    cards.forEach((card, index) => {
      // Force hidden state with !important to override any CSS
      card.style.setProperty('opacity', '0', 'important');
      card.style.setProperty('transform', 'translateY(20px)', 'important');
      card.style.transition = 'opacity 600ms ease-out, transform 600ms ease-out';
      card.style.transitionDelay = '0ms';
      
      const cardText = card.textContent.trim().substring(0, 30);
      const cardPosition = card.closest('.why-grid-left') ? 'LEFT' : 'RIGHT';
      const cardOrder = card.closest('.why-grid-left') ? 
        (card === card.closest('.why-grid-left').querySelector('.why-card:first-child') ? 'TOP' : 'BOTTOM') :
        (card === card.closest('.why-grid-right').querySelector('.why-card:first-child') ? 'TOP' : 'BOTTOM');
      
      console.log(`🔒 Set hidden state for Card ${index} (${cardPosition} ${cardOrder}):`, cardText + '...');
      
      // Special check for left upper card
      if (cardPosition === 'LEFT' && cardOrder === 'TOP') {
        console.log('🎯 Left upper card specifically set to hidden');
        // Double-check it's hidden
        setTimeout(() => {
          const currentOpacity = window.getComputedStyle(card).opacity;
          console.log('Left upper card opacity after 100ms:', currentOpacity);
        }, 100);
      }
    });
  }
  
  function createMouseEnterListener(section, cards) {
    section.addEventListener('mouseenter', function() {
      if (!hasAnimated) {
        console.log('Mouse entered section, starting animation');
        animateCards(cards);
        hasAnimated = true;
        // Remove the event listener after first trigger
        section.removeEventListener('mouseenter', arguments.callee);
      }
    });
    console.log('Mouse enter listener created and watching section');
  }
  
  function animateCards(cards) {
    console.log('Starting animation for', cards.length, 'cards');
    cards.forEach((card, index) => {
      const delay = index * 1000; // 1 second stagger between cards
      const cardText = card.textContent.trim().substring(0, 30);
      const cardPosition = card.closest('.why-grid-left') ? 'LEFT' : 'RIGHT';
      const cardOrder = card.closest('.why-grid-left') ? 
        (card === card.closest('.why-grid-left').querySelector('.why-card:first-child') ? 'TOP' : 'BOTTOM') :
        (card === card.closest('.why-grid-right').querySelector('.why-card:first-child') ? 'TOP' : 'BOTTOM');
      
      console.log(`Scheduling animation for Card ${index} (${cardPosition} ${cardOrder}) at ${delay}ms:`, cardText + '...');
      
      setTimeout(() => {
        card.style.setProperty('opacity', '1', 'important');
        card.style.setProperty('transform', 'translateY(0)', 'important');
        console.log(`✅ Animated Card ${index} (${cardPosition} ${cardOrder}):`, cardText + '...');
      }, delay);
    });
  }
  
  function showAllCardsImmediately() {
    const section = document.querySelector('[data-section="why-cd"]');
    if (!section) return;
    
    const cards = Array.from(section.querySelectorAll('.why-card'));
    cards.forEach(card => {
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
      card.style.transition = 'none';
    });
    console.log('Showed all cards immediately');
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStaggerCards);
  } else {
    initStaggerCards();
  }
  
  // Export for manual initialization if needed
  window.initStaggerCards = initStaggerCards;
})();
