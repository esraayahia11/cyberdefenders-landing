/**
 * CountUpStats - On-scroll number counting animation
 * A lightweight, performant counter animation that triggers when elements enter the viewport
 * 
 * Features:
 * - IntersectionObserver for viewport detection
 * - Smooth easing animation with requestAnimationFrame
 * - Respects prefers-reduced-motion
 * - Handles formatted numbers (K, M, +, commas)
 * - One-time animation per element
 * - Graceful error handling
 */

class CountUpStats {
    constructor(options = {}) {
        this.options = {
            duration: options.duration || 1200, // 1.2 seconds
            easing: options.easing || 'easeOutQuart',
            selector: options.selector || '.stat-number',
            rootMargin: options.rootMargin || '0px 0px -10% 0px',
            threshold: options.threshold || 0.1,
            ...options
        };

        this.animatedElements = new Set();
        this.observer = null;
        this.easingFunctions = {
            easeOutQuart: t => 1 - Math.pow(1 - t, 4),
            easeOutCubic: t => 1 - Math.pow(1 - t, 3),
            easeOutExpo: t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
        };

        this.init();
    }

    init() {
        // Check for reduced motion preference
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.setFinalValues();
            return;
        }

        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupObserver());
        } else {
            this.setupObserver();
        }
    }

    setupObserver() {
        const elements = document.querySelectorAll(this.options.selector);
        
        if (elements.length === 0) {
            console.warn('CountUpStats: No elements found with selector:', this.options.selector);
            return;
        }

        // Pre-parse all target values
        this.preParseTargets(elements);

        // Create intersection observer
        this.observer = new IntersectionObserver(
            (entries) => this.handleIntersection(entries),
            {
                rootMargin: this.options.rootMargin,
                threshold: this.options.threshold
            }
        );

        // Observe all elements
        elements.forEach(element => {
            if (!this.animatedElements.has(element)) {
                this.observer.observe(element);
            }
        });
    }

    preParseTargets(elements) {
        elements.forEach(element => {
            const targetValue = this.parseNumber(element.textContent || element.dataset.target || '0');
            element._countUpTarget = targetValue;
            element._countUpOriginal = element.textContent;
            element._countUpSuffix = this.extractSuffix(element.textContent);
        });
    }

    parseNumber(text) {
        if (!text) return 0;
        
        // Extract numeric part, handling K, M suffixes
        const cleanText = text.toString().replace(/[^\d.,KMB]/g, '');
        
        if (cleanText.includes('M')) {
            return parseFloat(cleanText.replace('M', '')) * 1000000;
        } else if (cleanText.includes('K')) {
            return parseFloat(cleanText.replace('K', '')) * 1000;
        } else if (cleanText.includes('B')) {
            return parseFloat(cleanText.replace('B', '')) * 1000000000;
        } else {
            return parseFloat(cleanText.replace(/,/g, '')) || 0;
        }
    }

    extractSuffix(text) {
        if (!text) return '';
        
        // Extract suffix (everything after the number)
        const match = text.toString().match(/[\d.,KMB]+(.*)/);
        return match ? match[1] : '';
    }

    formatNumber(num, suffix = '') {
        const rounded = Math.floor(num);
        
        // Handle large numbers with K, M suffixes
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M' + suffix;
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K' + suffix;
        } else if (num >= 100) {
            return rounded.toLocaleString() + suffix;
        } else {
            return rounded + suffix;
        }
    }

    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting && !this.animatedElements.has(entry.target)) {
                this.startAnimation(entry.target);
                this.observer.unobserve(entry.target);
            }
        });
    }

    startAnimation(element) {
        const targetValue = element._countUpTarget;
        const suffix = element._countUpSuffix;
        
        // Skip animation if target is 0
        if (targetValue === 0) {
            element.textContent = '0' + suffix;
            this.animatedElements.add(element);
            return;
        }

        this.animatedElements.add(element);
        
        const startTime = performance.now();
        const easingFunction = this.easingFunctions[this.options.easing] || this.easingFunctions.easeOutQuart;

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / this.options.duration, 1);
            
            // Apply easing
            const easedProgress = easingFunction(progress);
            const currentValue = targetValue * easedProgress;
            
            // Update display
            element.textContent = this.formatNumber(currentValue, suffix);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                // Ensure exact final value
                element.textContent = element._countUpOriginal;
            }
        };

        requestAnimationFrame(animate);
    }

    setFinalValues() {
        // For users with reduced motion preference
        const elements = document.querySelectorAll(this.options.selector);
        elements.forEach(element => {
            element._countUpTarget = this.parseNumber(element.textContent || element.dataset.target || '0');
            element._countUpOriginal = element.textContent;
            element._countUpSuffix = this.extractSuffix(element.textContent);
            // Keep original text as-is
        });
    }

    // Public method to manually trigger animation for specific elements
    trigger(element) {
        if (element && !this.animatedElements.has(element)) {
            this.startAnimation(element);
        }
    }

    // Public method to destroy the observer
    destroy() {
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
        this.animatedElements.clear();
    }
}

// Auto-initialize if script is loaded directly
if (typeof window !== 'undefined') {
    // Wait for DOM to be ready
    const initCountUp = () => {
        window.countUpStats = new CountUpStats();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCountUp);
    } else {
        initCountUp();
    }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CountUpStats;
}
