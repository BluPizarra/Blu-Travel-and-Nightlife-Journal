(function () {
  const THEME_STORAGE_KEY = 'blu-journal-theme';

  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('themeToggleBtn');
    if (!btn) return;

    const isDark = theme === 'dark';
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('aria-label', isDark ? 'Switch to Daylight theme' : 'Switch to Midnight theme');
    const label = btn.querySelector('.theme-toggle-label');
    if (label) label.textContent = isDark ? 'Midnight' : 'Daylight';
  }

  function initThemeToggle() {
    applyTheme(getPreferredTheme());
    const btn = document.getElementById('themeToggleBtn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      localStorage.setItem(THEME_STORAGE_KEY, next);
      applyTheme(next);
    });
  }

  function initMobileNav() {
    const toggleBtn = document.getElementById('navToggleBtn');
    const navMenu = document.getElementById('primaryNav');
    if (!toggleBtn || !navMenu) return;

    function setOpen(open, restoreFocus) {
      toggleBtn.setAttribute('aria-expanded', String(open));
      navMenu.classList.toggle('is-open', open);
      if (!open && restoreFocus) toggleBtn.focus();
    }

    toggleBtn.addEventListener('click', () => {
      const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen, false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        setOpen(false, true);
      }
    });

    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('is-open') && !navMenu.contains(e.target) && !toggleBtn.contains(e.target)) {
        setOpen(false, false);
      }
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false, false));
    });
  }

  // Track loading and broken-image states so every photo surface fails gracefully.
  function initImageStates() {
    document.querySelectorAll('img[data-managed-img]').forEach((img) => {
      const container = img.closest('[data-img-frame]');
      if (!container) return;

      function attachErrorBox() {
        container.setAttribute('data-img-state', 'error');
        container.removeAttribute('aria-busy');
        if (container.querySelector('.img-error-fallback')) return;

        const fallback = document.createElement('div');
        fallback.className = 'img-error-fallback';
        fallback.innerHTML =
          '<p>Photo unavailable right now.</p>' +
          '<button type="button" class="btn-retry-img">Retry photo</button>';

        fallback.querySelector('.btn-retry-img').addEventListener('click', (e) => {
          e.stopPropagation();
          fallback.remove();
          container.setAttribute('data-img-state', 'loading');
          container.setAttribute('aria-busy', 'true');
          const baseSrc = img.getAttribute('data-base-src') || img.src.split('?')[0];
          img.src = baseSrc + '?retry=' + Date.now();
        });

        container.appendChild(fallback);
      }

      if (!img.getAttribute('data-base-src')) {
        img.setAttribute('data-base-src', img.getAttribute('src') || '');
      }

      if (img.complete) {
        if (img.naturalWidth === 0) {
          attachErrorBox();
        } else {
          container.setAttribute('data-img-state', 'loaded');
          container.removeAttribute('aria-busy');
        }
      } else {
        container.setAttribute('data-img-state', 'loading');
        container.setAttribute('aria-busy', 'true');
      }

      img.addEventListener('load', () => {
        container.setAttribute('data-img-state', 'loaded');
        container.removeAttribute('aria-busy');
        const oldFallback = container.querySelector('.img-error-fallback');
        if (oldFallback) oldFallback.remove();
      });

      img.addEventListener('error', attachErrorBox);
    });
  }

  function initHomeMap() {
    const mapCanvas = document.getElementById('mapCanvas');
    if (!mapCanvas) return;

    const pins = Array.from(document.querySelectorAll('.map-pin'));
    const chips = Array.from(document.querySelectorAll('.pin-chip'));
    const filterTabs = Array.from(document.querySelectorAll('.map-filter-btn'));

    const previewImg = document.getElementById('previewImage');
    const previewCat = document.getElementById('previewCategoryBadge');
    const previewTitle = document.getElementById('previewTitle');
    const previewLoc = document.getElementById('previewLocationText');
    const previewSnippet = document.getElementById('previewSnippet');
    const previewLink = document.getElementById('previewLink');

    const mapLegendBar = document.getElementById('mapLegendBar');
    const legendTitleText = document.getElementById('legendTitleText');
    const legendIslandItem = document.getElementById('legendIslandItem');
    const legendNightlifeItem = document.getElementById('legendNightlifeItem');
    const manilaInset = document.getElementById('manilaInsetGroup');

    function showDestination(pinElement) {
      if (!pinElement) return;

      pins.forEach((p) => {
        p.classList.remove('active');
        p.setAttribute('aria-pressed', 'false');
      });
      chips.forEach((c) => {
        c.classList.remove('active');
        c.setAttribute('aria-pressed', 'false');
      });

      pinElement.classList.add('active');
      pinElement.setAttribute('aria-pressed', 'true');

      const destId = pinElement.dataset.id;
      const matchingChip = document.querySelector('.pin-chip[data-target="' + destId + '"]');
      if (matchingChip) {
        matchingChip.classList.add('active');
        matchingChip.setAttribute('aria-pressed', 'true');
      }

      const isIsland = pinElement.dataset.category === 'island';
      const previewFrame = previewImg.closest('[data-img-frame]');
      const newSrc = 'webprog/' + destId + '.jpg';

      if (previewFrame && previewImg.getAttribute('data-base-src') !== newSrc) {
        previewFrame.setAttribute('data-img-state', 'loading');
        previewFrame.setAttribute('aria-busy', 'true');
        previewImg.setAttribute('data-base-src', newSrc);
        previewImg.src = newSrc;
      }

      previewImg.alt = pinElement.dataset.title + ' preview photo';
      previewTitle.textContent = pinElement.dataset.title;
      previewLoc.textContent = pinElement.dataset.location;
      previewSnippet.textContent = pinElement.dataset.quote;
      previewLink.href = 'articles.html?place=' + destId + '#' + destId;

      if (isIsland) {
        previewCat.className = 'category-tag island';
        previewCat.textContent = 'Island Escape';
      } else {
        previewCat.className = 'category-tag nightlife';
        previewCat.textContent = 'Nightlife Hotspot';
      }
    }

    pins.forEach((pin) => {
      pin.addEventListener('mouseenter', () => showDestination(pin));
      pin.addEventListener('click', (e) => {
        e.stopPropagation();
        showDestination(pin);
      });
      pin.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          showDestination(pin);
        }
      });
    });

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const targetPin = document.getElementById('pin-' + chip.dataset.target);
        if (targetPin) showDestination(targetPin);
      });
    });

    filterTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        filterTabs.forEach((t) => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        const filter = tab.dataset.filter;
        if (filter === 'island') {
          mapLegendBar.className = 'map-legend-bar island-mode';
          legendTitleText.textContent = 'Filtered to Island Escapes (5 destinations)';
          legendIslandItem.style.display = 'inline-flex';
          legendNightlifeItem.style.display = 'none';
          if (manilaInset) manilaInset.style.opacity = '0.35';
        } else if (filter === 'nightlife') {
          mapLegendBar.className = 'map-legend-bar nightlife-mode';
          legendTitleText.textContent = 'Filtered to Nightlife Hotspots (5 destinations)';
          legendIslandItem.style.display = 'none';
          legendNightlifeItem.style.display = 'inline-flex';
          if (manilaInset) manilaInset.style.opacity = '1';
        } else {
          mapLegendBar.className = 'map-legend-bar';
          legendTitleText.textContent = 'Archipelago Overview (10 destinations)';
          legendIslandItem.style.display = 'inline-flex';
          legendNightlifeItem.style.display = 'inline-flex';
          if (manilaInset) manilaInset.style.opacity = '1';
        }

        pins.forEach((pin) => {
          const visible = filter === 'all' || pin.dataset.category === filter;
          pin.style.display = visible ? 'block' : 'none';
          pin.setAttribute('tabindex', visible ? '0' : '-1');
        });

        chips.forEach((chip) => {
          const visible = filter === 'all' || chip.classList.contains(filter);
          chip.style.display = visible ? 'inline-flex' : 'none';
        });

        const firstVisible = pins.find((p) => p.style.display !== 'none');
        if (firstVisible) showDestination(firstVisible);
      });
    });

    const eqToggleBtn = document.getElementById('equalizerToggleBtn');
    const eqWave = document.getElementById('equalizerWave');
    if (eqToggleBtn && eqWave) {
      eqToggleBtn.addEventListener('click', () => {
        const playing = eqWave.classList.toggle('is-playing');
        eqToggleBtn.setAttribute('aria-pressed', String(playing));
        eqToggleBtn.textContent = playing ? 'Pause Pulse' : 'Animate Pulse';
      });
    }
  }

  function initArticlesPage() {
    const grid = document.getElementById('articlesGrid');
    if (!grid) return;

    const filterTabs = Array.from(document.querySelectorAll('.articles-filter-btn'));
    const cards = Array.from(document.querySelectorAll('.article-post-card'));
    const searchInput = document.getElementById('storySearch');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const resultStatus = document.getElementById('articlesResultStatus');
    const emptyState = document.getElementById('articlesEmptyState');
    const emptyMessage = document.getElementById('emptyStateMessage');
    const resetEmptyBtn = document.getElementById('btnResetEmptyFilters');

    const banner = document.getElementById('singlePlaceBanner');
    const singlePlaceName = document.getElementById('singlePlaceName');
    const btnResetSingle = document.getElementById('btnResetSingle');
    const unknownBanner = document.getElementById('unknownPlaceBanner');
    const unknownPlaceLabel = document.getElementById('unknownPlaceLabel');
    const btnDismissUnknown = document.getElementById('btnDismissUnknown');

    let activeFilter = 'all';
    let isolatedPlaceId = null;

    function updateGridView() {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      let visibleCount = 0;

      if (clearSearchBtn) {
        clearSearchBtn.hidden = query.length === 0;
      }

      if (isolatedPlaceId) {
        cards.forEach((card) => {
          const match = card.id === isolatedPlaceId;
          card.style.display = match ? 'flex' : 'none';
          card.classList.toggle('focused-single-post', match);
          card.classList.remove('is-lead-dispatch');
          if (match) visibleCount += 1;
        });
        if (emptyState) emptyState.hidden = true;
        if (resultStatus) resultStatus.textContent = 'Showing 1 selected destination';
        return;
      }

      if (banner) banner.style.display = 'none';

      cards.forEach((card) => {
        card.classList.remove('focused-single-post');
        card.classList.remove('is-lead-dispatch');

        const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
        const searchable = (card.dataset.search || card.textContent).toLowerCase();
        const matchesQuery = query === '' || searchable.includes(query);
        const visible = matchesCategory && matchesQuery;

        card.style.display = visible ? 'flex' : 'none';
        if (visible) visibleCount += 1;
      });

      // Highlight the first card as an editorial lead dispatch when viewing the full collection.
      if (activeFilter === 'all' && query === '' && cards.length > 0) {
        cards[0].classList.add('is-lead-dispatch');
      }

      if (resultStatus) {
        resultStatus.textContent = 'Showing ' + visibleCount + ' of ' + cards.length + ' stories';
      }

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
        if (visibleCount === 0 && emptyMessage) {
          const categoryLabel =
            activeFilter === 'island' ? 'Island Escapes' : activeFilter === 'nightlife' ? 'Nightlife Hotspots' : 'All Stories';
          emptyMessage.textContent = query
            ? 'No destinations match "' + searchInput.value.trim() + '" in ' + categoryLabel + '.'
            : 'No destinations match the selected filter.';
        }
      }
    }

    function resetAllFilters() {
      isolatedPlaceId = null;
      activeFilter = 'all';
      if (searchInput) searchInput.value = '';
      if (unknownBanner) unknownBanner.hidden = true;
      filterTabs.forEach((t) => {
        const isAll = t.dataset.filter === 'all';
        t.classList.toggle('active', isAll);
        t.setAttribute('aria-selected', String(isAll));
      });
      if (window.history.pushState) {
        window.history.pushState({ path: window.location.pathname }, '', window.location.pathname);
      }
      updateGridView();
    }

    document.querySelectorAll('.btn-toggle-desc').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.target;
        const fullDesc = document.getElementById(targetId);
        if (!fullDesc) return;

        const isExpanded = fullDesc.classList.toggle('expanded');
        btn.classList.toggle('active', isExpanded);
        btn.setAttribute('aria-expanded', String(isExpanded));
        const label = btn.querySelector('.btn-toggle-label');
        if (label) label.textContent = isExpanded ? 'Collapse Entry' : 'Read Full Entry';
      });
    });

    filterTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        isolatedPlaceId = null;
        activeFilter = tab.dataset.filter;
        filterTabs.forEach((t) => {
          const selected = t === tab;
          t.classList.toggle('active', selected);
          t.setAttribute('aria-selected', String(selected));
        });
        updateGridView();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        isolatedPlaceId = null;
        updateGridView();
      });
    }

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        updateGridView();
      });
    }

    if (resetEmptyBtn) resetEmptyBtn.addEventListener('click', resetAllFilters);
    if (btnResetSingle) btnResetSingle.addEventListener('click', resetAllFilters);
    if (btnDismissUnknown) {
      btnDismissUnknown.addEventListener('click', () => {
        if (unknownBanner) unknownBanner.hidden = true;
        if (window.history.pushState) {
          window.history.pushState({ path: window.location.pathname }, '', window.location.pathname);
        }
      });
    }

    // Check URL deep-link (?place=id or #id) and handle unknown destinations clearly.
    const urlParams = new URLSearchParams(window.location.search);
    let targetPlace = urlParams.get('place');
    if (!targetPlace && window.location.hash) {
      targetPlace = window.location.hash.replace('#', '');
    }

    if (targetPlace) {
      const targetCard = document.getElementById(targetPlace);
      if (targetCard && targetCard.classList.contains('article-post-card')) {
        isolatedPlaceId = targetPlace;
        const fullDesc = document.getElementById('full-desc-' + targetPlace);
        const toggleBtn = targetCard.querySelector('.btn-toggle-desc');
        if (fullDesc) fullDesc.classList.add('expanded');
        if (toggleBtn) {
          toggleBtn.classList.add('active');
          toggleBtn.setAttribute('aria-expanded', 'true');
          const label = toggleBtn.querySelector('.btn-toggle-label');
          if (label) label.textContent = 'Collapse Entry';
        }
        if (banner) {
          banner.style.display = 'flex';
          const titleEl = targetCard.querySelector('.article-post-title');
          if (titleEl && singlePlaceName) singlePlaceName.textContent = titleEl.textContent;
        }
        filterTabs.forEach((t) => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        updateGridView();
        setTimeout(() => targetCard.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
      } else {
        if (unknownBanner && unknownPlaceLabel) {
          unknownPlaceLabel.textContent = targetPlace;
          unknownBanner.hidden = false;
        }
        updateGridView();
      }
    } else {
      updateGridView();
    }

    // Accessible Lightbox Dialog with Escape close, Prev/Next navigation, and focus return.
    const lightbox = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxCloseBtn');
    const lightboxPrev = document.getElementById('lightboxPrevBtn');
    const lightboxNext = document.getElementById('lightboxNextBtn');
    const triggers = Array.from(document.querySelectorAll('.article-image-trigger'));

    let currentLightboxIndex = -1;
    let lastTriggerEl = null;

    function getVisibleTriggers() {
      return triggers.filter((btn) => {
        const card = btn.closest('.article-post-card');
        return card && card.style.display !== 'none';
      });
    }

    function renderLightboxAt(visibleList, index) {
      if (!visibleList.length) return;
      const safeIndex = (index + visibleList.length) % visibleList.length;
      currentLightboxIndex = safeIndex;
      const trigger = visibleList[safeIndex];
      const img = trigger.querySelector('img');
      if (!img) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      if (lightboxCaption) {
        lightboxCaption.textContent = trigger.dataset.caption || img.alt;
      }
      const multi = visibleList.length > 1;
      if (lightboxPrev) lightboxPrev.hidden = !multi;
      if (lightboxNext) lightboxNext.hidden = !multi;
    }

    function openLightbox(triggerBtn) {
      if (!lightbox) return;
      const visibleList = getVisibleTriggers();
      const idx = visibleList.indexOf(triggerBtn);
      if (idx === -1) return;

      lastTriggerEl = triggerBtn;
      renderLightboxAt(visibleList, idx);
      lightbox.classList.add('active');
      lightbox.setAttribute('aria-hidden', 'false');
      if (lightboxClose) lightboxClose.focus();
    }

    function closeLightbox() {
      if (!lightbox || !lightbox.classList.contains('active')) return;
      lightbox.classList.remove('active');
      lightbox.setAttribute('aria-hidden', 'true');
      if (lastTriggerEl) {
        lastTriggerEl.focus();
        lastTriggerEl = null;
      }
    }

    triggers.forEach((btn) => {
      btn.addEventListener('click', () => openLightbox(btn));
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', () => renderLightboxAt(getVisibleTriggers(), currentLightboxIndex - 1));
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', () => renderLightboxAt(getVisibleTriggers(), currentLightboxIndex + 1));
    }

    if (lightbox) {
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (!lightbox || !lightbox.classList.contains('active')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        renderLightboxAt(getVisibleTriggers(), currentLightboxIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        renderLightboxAt(getVisibleTriggers(), currentLightboxIndex + 1);
      } else if (e.key === 'Tab') {
        const focusables = [lightboxClose, lightboxPrev, lightboxNext].filter((el) => el && !el.hidden);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initMobileNav();
    initImageStates();
    initHomeMap();
    initArticlesPage();
  });
})();
