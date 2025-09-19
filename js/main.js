/* IBM Z OMEGAMON AI Technical Documentation - Main Interactive Features */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all interactive components
    initCollapsibleSections();
    initTabComponents();
    initSearchFunctionality();
    initImageGallery();
    initTooltips();
    initBookmarkFunctionality();
    initPrintOptimization();
    initThemeToggle();
    initContentFiltering();
    initProgressTracking();
    
    console.log('OMEGAMON Technical Documentation initialized');
});

// Collapsible Sections
function initCollapsibleSections() {
    const collapsibleHeaders = document.querySelectorAll('.collapsible-header');
    
    collapsibleHeaders.forEach(header => {
        header.addEventListener('click', function() {
            const content = this.nextElementSibling;
            const isActive = this.classList.contains('active');
            
            // Toggle active state
            this.classList.toggle('active');
            
            // Toggle content visibility
            if (content && content.classList.contains('collapsible-content')) {
                if (isActive) {
                    content.classList.add('hidden');
                    this.setAttribute('aria-expanded', 'false');
                } else {
                    content.classList.remove('hidden');
                    this.setAttribute('aria-expanded', 'true');
                }
            }
            
            // Rotate arrow icon
            const arrow = this.querySelector('svg');
            if (arrow) {
                arrow.style.transform = isActive ? 'rotate(0deg)' : 'rotate(180deg)';
            }
        });
        
        // Set initial ARIA attributes
        header.setAttribute('aria-expanded', 'false');
        header.setAttribute('role', 'button');
    });
}

// Tab Components
function initTabComponents() {
    const tabContainers = document.querySelectorAll('.tab-container');
    
    tabContainers.forEach(container => {
        const tabHeaders = container.querySelectorAll('.tab-header');
        const tabPanes = container.querySelectorAll('.tab-pane');
        
        tabHeaders.forEach((header, index) => {
            header.addEventListener('click', function() {
                const targetTab = this.getAttribute('data-tab');
                
                // Remove active class from all headers and panes
                tabHeaders.forEach(h => {
                    h.classList.remove('active');
                    h.classList.add('text-gray-500', 'border-transparent');
                    h.classList.remove('text-blue-600', 'border-blue-500');
                });
                
                tabPanes.forEach(pane => {
                    pane.classList.add('hidden');
                    pane.classList.remove('active');
                });
                
                // Add active class to clicked header
                this.classList.add('active');
                this.classList.remove('text-gray-500', 'border-transparent');
                this.classList.add('text-blue-600', 'border-blue-500');
                
                // Show corresponding pane
                const targetPane = container.querySelector(`#${targetTab}`);
                if (targetPane) {
                    targetPane.classList.remove('hidden');
                    targetPane.classList.add('active');
                }
                
                // Update ARIA attributes
                tabHeaders.forEach(h => h.setAttribute('aria-selected', 'false'));
                this.setAttribute('aria-selected', 'true');
            });
            
            // Set initial ARIA attributes
            header.setAttribute('role', 'tab');
            header.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
        });
    });
}

// Search Functionality
function initSearchFunctionality() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;
    
    let searchResults = null;
    let searchIndex = [];
    
    // Build search index
    function buildSearchIndex() {
        const sections = document.querySelectorAll('.section-content');
        searchIndex = [];
        
        sections.forEach(section => {
            const sectionId = section.id;
            const sectionTitle = section.querySelector('h2')?.textContent || '';
            const textContent = section.textContent.toLowerCase();
            const headings = Array.from(section.querySelectorAll('h3, h4')).map(h => h.textContent);
            
            searchIndex.push({
                id: sectionId,
                title: sectionTitle,
                content: textContent,
                headings: headings,
                element: section
            });
        });
    }
    
    // Create search results container
    function createSearchResults() {
        if (searchResults) return;
        
        searchResults = document.createElement('div');
        searchResults.className = 'search-results hidden';
        searchInput.parentElement.appendChild(searchResults);
    }
    
    // Perform search
    function performSearch(query) {
        if (!query || query.length < 2) {
            hideSearchResults();
            return;
        }
        
        const results = searchIndex.filter(item => {
            return item.content.includes(query.toLowerCase()) ||
                   item.title.toLowerCase().includes(query.toLowerCase()) ||
                   item.headings.some(heading => heading.toLowerCase().includes(query.toLowerCase()));
        });
        
        displaySearchResults(results, query);
    }
    
    // Display search results
    function displaySearchResults(results, query) {
        if (!searchResults) return;
        
        if (results.length === 0) {
            searchResults.innerHTML = '<div class="search-result-item">No results found</div>';
        } else {
            searchResults.innerHTML = results.map(result => {
                const highlightedTitle = highlightText(result.title, query);
                return `
                    <div class="search-result-item" data-section="${result.id}">
                        <div class="font-semibold">${highlightedTitle}</div>
                        <div class="text-sm text-gray-600">${result.id.replace('#', '').replace('-', ' ')}</div>
                    </div>
                `;
            }).join('');
        }
        
        searchResults.classList.remove('hidden');
        
        // Add click handlers to results
        searchResults.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', function() {
                const sectionId = this.getAttribute('data-section');
                if (sectionId && window.navigationUtils) {
                    window.navigationUtils.scrollToSection('#' + sectionId);
                    hideSearchResults();
                    searchInput.value = '';
                }
            });
        });
    }
    
    // Highlight search terms
    function highlightText(text, query) {
        if (!query) return text;
        const regex = new RegExp(`(${query})`, 'gi');
        return text.replace(regex, '<span class="search-highlight">$1</span>');
    }
    
    // Hide search results
    function hideSearchResults() {
        if (searchResults) {
            searchResults.classList.add('hidden');
        }
    }
    
    // Initialize search
    buildSearchIndex();
    createSearchResults();
    
    // Search input event listeners
    let searchTimeout;
    searchInput.addEventListener('input', function() {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            performSearch(this.value);
        }, 300);
    });
    
    // Hide results when clicking outside
    document.addEventListener('click', function(e) {
        if (!searchInput.parentElement.contains(e.target)) {
            hideSearchResults();
        }
    });
    
    // Keyboard navigation for search results
    searchInput.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            hideSearchResults();
            this.blur();
        }
    });
}

// Image Gallery
function initImageGallery() {
    const images = document.querySelectorAll('img');
    
    images.forEach(img => {
        img.addEventListener('click', function() {
            openImageModal(this);
        });
        
        // Add loading animation
        img.addEventListener('load', function() {
            this.classList.add('fade-in');
        });
        
        // Add error handling
        img.addEventListener('error', function() {
            this.style.display = 'none';
            console.warn('Failed to load image:', this.src);
        });
    });
}

// Image Modal
function openImageModal(img) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content max-w-4xl">
            <div class="modal-header">
                <h3 class="text-lg font-semibold">${img.alt || 'Image'}</h3>
                <button class="modal-close">&times;</button>
            </div>
            <div class="text-center">
                <img src="${img.src}" alt="${img.alt}" class="max-w-full h-auto">
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Close modal handlers
    const closeBtn = modal.querySelector('.modal-close');
    closeBtn.addEventListener('click', () => {
        modal.remove();
    });
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
    
    // Keyboard close
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            modal.remove();
        }
    });
}

// Tooltips
function initTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip-text';
        tooltip.textContent = element.getAttribute('data-tooltip');
        
        element.classList.add('tooltip');
        element.appendChild(tooltip);
    });
}

// Bookmark Functionality
function initBookmarkFunctionality() {
    const bookmarks = JSON.parse(localStorage.getItem('omegamon-bookmarks') || '[]');
    
    // Add bookmark buttons to sections
    const sections = document.querySelectorAll('.section-content');
    sections.forEach(section => {
        const header = section.querySelector('h2');
        if (header) {
            const bookmarkBtn = document.createElement('button');
            bookmarkBtn.className = 'bookmark-btn ml-4 text-gray-400 hover:text-yellow-500 transition-colors';
            bookmarkBtn.innerHTML = '★';
            bookmarkBtn.title = 'Bookmark this section';
            
            if (bookmarks.includes(section.id)) {
                bookmarkBtn.classList.add('text-yellow-500');
            }
            
            bookmarkBtn.addEventListener('click', function() {
                toggleBookmark(section.id, bookmarkBtn);
            });
            
            header.appendChild(bookmarkBtn);
        }
    });
    
    // Create bookmarks menu
    createBookmarksMenu();
}

function toggleBookmark(sectionId, button) {
    let bookmarks = JSON.parse(localStorage.getItem('omegamon-bookmarks') || '[]');
    
    if (bookmarks.includes(sectionId)) {
        bookmarks = bookmarks.filter(id => id !== sectionId);
        button.classList.remove('text-yellow-500');
        button.title = 'Bookmark this section';
    } else {
        bookmarks.push(sectionId);
        button.classList.add('text-yellow-500');
        button.title = 'Remove bookmark';
    }
    
    localStorage.setItem('omegamon-bookmarks', JSON.stringify(bookmarks));
    updateBookmarksMenu();
}

function createBookmarksMenu() {
    const bookmarksMenu = document.createElement('div');
    bookmarksMenu.className = 'fixed top-20 right-4 bg-white border border-gray-200 rounded-lg shadow-lg p-4 hidden z-40';
    bookmarksMenu.id = 'bookmarks-menu';
    bookmarksMenu.innerHTML = `
        <h4 class="font-semibold mb-2">Bookmarks</h4>
        <div id="bookmarks-list"></div>
    `;
    
    document.body.appendChild(bookmarksMenu);
    updateBookmarksMenu();
}

function updateBookmarksMenu() {
    const bookmarksList = document.getElementById('bookmarks-list');
    const bookmarks = JSON.parse(localStorage.getItem('omegamon-bookmarks') || '[]');
    
    if (bookmarks.length === 0) {
        bookmarksList.innerHTML = '<p class="text-gray-500 text-sm">No bookmarks yet</p>';
    } else {
        bookmarksList.innerHTML = bookmarks.map(sectionId => {
            const section = document.getElementById(sectionId);
            const title = section?.querySelector('h2')?.textContent || sectionId;
            return `
                <a href="#${sectionId}" class="block py-1 text-sm text-blue-600 hover:text-blue-800">
                    ${title}
                </a>
            `;
        }).join('');
    }
}

// Print Optimization
function initPrintOptimization() {
    // Add print styles dynamically
    const printStyles = document.createElement('style');
    printStyles.textContent = `
        @media print {
            .fixed { position: static !important; }
            .hidden { display: none !important; }
            .collapsible-content { display: block !important; }
            .tab-pane { display: block !important; }
            .section-content { page-break-inside: avoid; }
            nav, .search-results, .modal { display: none !important; }
        }
    `;
    document.head.appendChild(printStyles);
    
    // Add print button
    const printBtn = document.createElement('button');
    printBtn.className = 'fixed bottom-20 right-6 bg-green-600 text-white p-3 rounded-full shadow-lg hover:bg-green-700 transition-colors z-40';
    printBtn.innerHTML = `
        <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path>
        </svg>
    `;
    printBtn.title = 'Print Documentation';
    
    printBtn.addEventListener('click', function() {
        // Expand all collapsible sections for printing
        const collapsibleContents = document.querySelectorAll('.collapsible-content');
        collapsibleContents.forEach(content => {
            content.classList.remove('hidden');
        });
        
        // Show all tab panes for printing
        const tabPanes = document.querySelectorAll('.tab-pane');
        tabPanes.forEach(pane => {
            pane.classList.remove('hidden');
        });
        
        window.print();
    });
    
    document.body.appendChild(printBtn);
}

// Theme Toggle
function initThemeToggle() {
    const themeToggle = document.createElement('button');
    themeToggle.className = 'fixed top-20 left-4 bg-gray-200 dark:bg-gray-700 p-2 rounded-full shadow-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors z-40';
    themeToggle.innerHTML = `
        <svg class="w-5 h-5 text-gray-800 dark:text-gray-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
        </svg>
    `;
    themeToggle.title = 'Toggle Dark Mode';
    
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('omegamon-theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
    }
    
    themeToggle.addEventListener('click', function() {
        document.documentElement.classList.toggle('dark');
        const isDark = document.documentElement.classList.contains('dark');
        localStorage.setItem('omegamon-theme', isDark ? 'dark' : 'light');
    });
    
    document.body.appendChild(themeToggle);
}

// Content Filtering
function initContentFiltering() {
    // Add filter buttons for different content types
    const filterContainer = document.createElement('div');
    filterContainer.className = 'fixed top-32 left-4 bg-white border border-gray-200 rounded-lg shadow-lg p-2 z-40';
    filterContainer.innerHTML = `
        <div class="text-xs font-semibold text-gray-600 mb-2">Filter Content</div>
        <div class="space-y-1">
            <button class="filter-btn active block w-full text-left px-2 py-1 text-xs rounded hover:bg-gray-100" data-filter="all">All Content</button>
            <button class="filter-btn block w-full text-left px-2 py-1 text-xs rounded hover:bg-gray-100" data-filter="technical">Technical Details</button>
            <button class="filter-btn block w-full text-left px-2 py-1 text-xs rounded hover:bg-gray-100" data-filter="configuration">Configuration</button>
            <button class="filter-btn block w-full text-left px-2 py-1 text-xs rounded hover:bg-gray-100" data-filter="security">Security</button>
        </div>
    `;
    
    document.body.appendChild(filterContainer);
    
    // Filter functionality
    const filterBtns = filterContainer.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Update active button
            filterBtns.forEach(b => b.classList.remove('active', 'bg-blue-100', 'text-blue-800'));
            this.classList.add('active', 'bg-blue-100', 'text-blue-800');
            
            // Apply filter
            applyContentFilter(filter);
        });
    });
}

function applyContentFilter(filter) {
    const sections = document.querySelectorAll('.section-content');
    
    sections.forEach(section => {
        if (filter === 'all') {
            section.style.display = 'block';
        } else {
            const shouldShow = section.id.includes(filter) || 
                             section.textContent.toLowerCase().includes(filter);
            section.style.display = shouldShow ? 'block' : 'none';
        }
    });
}

// Progress Tracking
function initProgressTracking() {
    const sections = document.querySelectorAll('.section-content');
    const visitedSections = JSON.parse(localStorage.getItem('omegamon-progress') || '[]');
    
    // Mark visited sections
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.id;
                if (!visitedSections.includes(sectionId)) {
                    visitedSections.push(sectionId);
                    localStorage.setItem('omegamon-progress', JSON.stringify(visitedSections));
                    updateProgressIndicator();
                }
            }
        });
    }, { threshold: 0.5 });
    
    sections.forEach(section => {
        observer.observe(section);
    });
    
    updateProgressIndicator();
}

function updateProgressIndicator() {
    const visitedSections = JSON.parse(localStorage.getItem('omegamon-progress') || '[]');
    const totalSections = document.querySelectorAll('.section-content').length;
    const progress = (visitedSections.length / totalSections) * 100;
    
    // Update or create progress indicator
    let progressIndicator = document.getElementById('reading-progress');
    if (!progressIndicator) {
        progressIndicator = document.createElement('div');
        progressIndicator.id = 'reading-progress';
        progressIndicator.className = 'fixed bottom-32 right-6 bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-40';
        document.body.appendChild(progressIndicator);
    }
    
    progressIndicator.innerHTML = `
        <div class="text-xs font-semibold text-gray-600 mb-1">Reading Progress</div>
        <div class="progress-container">
            <div class="progress-bar" style="width: ${progress}%"></div>
        </div>
        <div class="text-xs text-gray-500 mt-1">${visitedSections.length}/${totalSections} sections</div>
    `;
}

// Utility Functions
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

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Export utilities for other scripts
window.omegamonUtils = {
    debounce,
    throttle,
    openImageModal,
    toggleBookmark,
    applyContentFilter
};