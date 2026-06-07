// ==============================
// OneBlog Hexo Theme - Search & UI
// ==============================

// ==============================
// Mobile menu toggle
function toggleMenu() {
  const navLinks = document.getElementById('navLinks');
  const menuToggle = document.getElementById('menuToggle');
  navLinks.classList.toggle('is-open');
  menuToggle.classList.toggle('is-active');
}

// ==============================
// Search with smooth animation
// ==============================
var searchData = null;     // cached search.json
var searchTimer = null;    // debounce timer

function toggleSearch() {
  const wrapper = document.getElementById('searchWrapper');
  const input = document.getElementById('searchInput');
  const overlay = document.getElementById('searchOverlay');

  if (wrapper.classList.contains('is-open')) {
    // Close
    wrapper.classList.remove('is-open');
    wrapper.classList.add('is-closing');
    overlay.classList.remove('is-visible');
    setTimeout(function() {
      wrapper.classList.remove('is-closing');
    }, 350);
    return;
  }

  // Open
  wrapper.classList.add('is-open');
  overlay.classList.add('is-visible');
  setTimeout(function() { input.focus(); }, 80);

  // Load search index on first open
  if (!searchData) {
    fetch('/search.json')
      .then(function(r) { return r.json(); })
      .then(function(data) {
        searchData = data;
      })
      .catch(function() {});
  }
}

function closeSearch() {
  const wrapper = document.getElementById('searchWrapper');
  const input = document.getElementById('searchInput');
  const overlay = document.getElementById('searchOverlay');
  const results = document.getElementById('searchResults');

  if (!wrapper.classList.contains('is-open')) return;

  wrapper.classList.remove('is-open');
  wrapper.classList.add('is-closing');
  overlay.classList.remove('is-visible');
  results.innerHTML = '';
  results.classList.remove('has-results');
  input.value = '';

  setTimeout(function() {
    wrapper.classList.remove('is-closing');
  }, 350);
}

function doSearch(query) {
  const results = document.getElementById('searchResults');
  if (!query.trim() || !searchData) {
    results.innerHTML = '';
    results.classList.remove('has-results');
    return;
  }

  var q = query.toLowerCase();
  var matched = [];
  var posts = searchData.posts || [];

  for (var i = 0; i < posts.length; i++) {
    var p = posts[i];
    var score = 0;
    if (p.title.toLowerCase().indexOf(q) !== -1) score += 10;
    if (p.tags && p.tags.some(function(t) { return t.toLowerCase().indexOf(q) !== -1; })) score += 5;
    if (p.categories && p.categories.some(function(c) { return c.toLowerCase().indexOf(q) !== -1; })) score += 3;
    if (p.excerpt && p.excerpt.toLowerCase().indexOf(q) !== -1) score += 1;
    if (score > 0) matched.push({ post: p, score: score });
  }

  matched.sort(function(a, b) { return b.score - a.score; });

  if (matched.length === 0) {
    results.innerHTML = '<div class="search-result-empty">未找到相关文章</div>';
    results.classList.add('has-results');
    return;
  }

  var html = '';
  var maxShow = Math.min(matched.length, 8);
  for (var j = 0; j < maxShow; j++) {
    var m = matched[j].post;
    var titleHighlighted = highlightText(m.title, q);
    html += '<a href="/' + m.path + '" class="search-result-item" onclick="closeSearch()">';
    html += '  <div class="result-title">' + titleHighlighted + '</div>';
    html += '  <div class="result-meta">' + m.date;
    if (m.categories && m.categories.length) {
      html += ' · <span class="result-category">' + m.categories.join(', ') + '</span>';
    }
    html += '  </div>';
    if (m.excerpt) {
      var excerptMatch = highlightText(m.excerpt.substring(0, 120), q);
      html += '  <div class="result-excerpt">' + excerptMatch + '</div>';
    }
    html += '</a>';
  }
  if (matched.length > 8) {
    html += '<div class="search-result-more">还有 ' + (matched.length - 8) + ' 个结果</div>';
  }

  results.innerHTML = html;
  results.classList.add('has-results');
}

function highlightText(text, query) {
  if (!text) return '';
  var idx = text.toLowerCase().indexOf(query);
  if (idx === -1) return escapeHtml(text);
  return escapeHtml(text.substring(0, idx)) +
    '<strong class="search-highlight">' + escapeHtml(text.substring(idx, idx + query.length)) + '</strong>' +
    escapeHtml(text.substring(idx + query.length));
}

function escapeHtml(str) {
  return String(str).replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Debounced search input handler
function onSearchInput() {
  if (searchTimer) clearTimeout(searchTimer);
  var input = document.getElementById('searchInput');
  searchTimer = setTimeout(function() { doSearch(input.value); }, 200);
}

// Keyboard navigation in search results
function onSearchKeydown(e) {
  if (e.key === 'Escape') {
    closeSearch();
    return;
  }
  if (e.key === 'Enter') {
    var results = document.getElementById('searchResults');
    var active = results.querySelector('.result-item-active');
    if (active) {
      window.location.href = active.getAttribute('href');
      closeSearch();
      return;
    }
    // If no active item, click the first one
    var first = results.querySelector('.search-result-item');
    if (first) {
      window.location.href = first.getAttribute('href');
      closeSearch();
    }
    return;
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    var results = document.getElementById('searchResults');
    var items = results.querySelectorAll('.search-result-item');
    if (!items.length) return;
    var activeIdx = -1;
    for (var i = 0; i < items.length; i++) {
      if (items[i].classList.contains('result-item-active')) {
        activeIdx = i;
        items[i].classList.remove('result-item-active');
        break;
      }
    }
    if (e.key === 'ArrowDown') {
      activeIdx = Math.min(activeIdx + 1, items.length - 1);
    } else {
      activeIdx = Math.max(activeIdx - 1, 0);
    }
    items[activeIdx].classList.add('result-item-active');
    items[activeIdx].scrollIntoView({ block: 'nearest' });
  }
}

// ==============================
// Back to top
// ==============================
window.addEventListener('scroll', function() {
  var btn = document.getElementById('backToTop');
  if (btn) {
    if (window.scrollY > 300) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }
});

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==============================
// Comment submission
// ==============================
function submitComment() {
  var input = document.getElementById('commentInput');
  var list = document.getElementById('commentList');
  var text = input.value.trim();
  if (!text) return;

  var noComments = list.querySelector('.no-comments');
  if (noComments) noComments.remove();

  var item = document.createElement('div');
  item.className = 'comment-item';
  var now = new Date();
  var timeStr = now.getFullYear() + '-' +
    String(now.getMonth() + 1).padStart(2, '0') + '-' +
    String(now.getDate()).padStart(2, '0') + ' ' +
    String(now.getHours()).padStart(2, '0') + ':' +
    String(now.getMinutes()).padStart(2, '0');

  var guestName = window.ONE_COMMENT_GUEST || '访客';
  item.innerHTML =
    '<div class="comment-avatar">' + guestName.charAt(0) + '</div>' +
    '<div class="comment-main">' +
      '<div class="comment-info">' +
        '<span class="comment-user">' + guestName + '</span>' +
        '<span class="comment-date">' + timeStr + '</span>' +
      '</div>' +
      '<div class="comment-text">' + escapeHtml(text) + '</div>' +
    '</div>';
  list.prepend(item);
  input.value = '';
}

// Close menu on link click
document.addEventListener('click', function(e) {
  var navLinks = document.getElementById('navLinks');
  if (navLinks && navLinks.classList.contains('is-open')) {
    if (e.target.closest('.nav-links a')) {
      navLinks.classList.remove('is-open');
      document.getElementById('menuToggle').classList.remove('is-active');
    }
  }
});

// ==============================
// Floating Table of Contents (TOC)
// ==============================
(function() {
  var tocFloating = document.getElementById('tocFloating');
  var tocCollapsed = document.getElementById('tocCollapsed');
  var tocNav = document.getElementById('tocNav');
  if (!tocFloating || !tocNav) return;

  // Extract headings from article body
  var articleBody = document.querySelector('.article-body');
  if (!articleBody) return;

  var headings = articleBody.querySelectorAll('h2, h3');
  if (headings.length === 0) return;

  // Build TOC links
  var html = '';
  for (var i = 0; i < headings.length; i++) {
    var h = headings[i];
    var level = h.tagName.toLowerCase() === 'h3' ? 3 : 2;
    var text = h.textContent || h.innerText;
    var id = h.id || text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w\u4e00-\u9fff-]/g, '');
    h.id = id;

    html += '<a href="#' + id + '" class="toc-link ' + (level === 2 ? 'toc-h2' : 'toc-h3') + '">' +
      escapeHtml(text.trim()) + '</a>';
  }
  tocNav.innerHTML = html;

  // Default to collapsed state - show the floating icon
  tocCollapsed.style.display = 'flex';

  // Hide/show TOC functions
  window.hideToc = function() {
    tocFloating.classList.remove('toc-anim-in');
    tocFloating.classList.add('toc-anim-out');
    setTimeout(function() {
      tocFloating.style.display = 'none';
      tocCollapsed.style.display = 'flex';
    }, 300);
  };

  window.showToc = function() {
    tocCollapsed.style.display = 'none';
    tocFloating.style.display = 'block';
    tocFloating.classList.remove('toc-anim-out');
    tocFloating.classList.add('toc-anim-in');
  };

  // Dragging support (desktop only)
  var isDragging = false;
  var dragOffsetX = 0;
  var dragOffsetY = 0;
  var tocHeader = document.getElementById('tocHeader');

  if (tocHeader && window.innerWidth > 992) {
    tocHeader.addEventListener('mousedown', function(e) {
      if (e.target.closest('.toc-close')) return;
      isDragging = true;
      var rect = tocFloating.getBoundingClientRect();
      dragOffsetX = e.clientX - rect.left;
      dragOffsetY = e.clientY - rect.top;
      tocFloating.style.right = 'auto';
      tocFloating.style.left = rect.left + 'px';
      tocFloating.style.bottom = (window.innerHeight - rect.bottom) + 'px';
      e.preventDefault();
    });

    document.addEventListener('mousemove', function(e) {
      if (!isDragging) return;
      tocFloating.style.left = (e.clientX - dragOffsetX) + 'px';
      tocFloating.style.bottom = (window.innerHeight - e.clientY - dragOffsetY) + 'px';
    });

    document.addEventListener('mouseup', function() {
      isDragging = false;
    });
  }

  // Smooth scroll for TOC links
  tocNav.addEventListener('click', function(e) {
    var link = e.target.closest('.toc-link');
    if (!link) return;
    e.preventDefault();
    var targetId = link.getAttribute('href').substring(1);
    var target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
})();
