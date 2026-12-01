/*!
 * hub-gsct2026 v1.0.0 (https://github.com/ChillibyteUK/hub-gsct2026)
 * Copyright 2026 Chillibyte - DS
 * Licensed under GPL-3.0
 */
(function () {
	'use strict';

	/**
	 * Mobile nav toggle. Wires any button with aria-controls pointing at a
	 * .navbar-collapse to show/hide it and keep aria-expanded in sync — this is
	 * the entire replacement for Bootstrap's Collapse component for this use case.
	 */
	function initNavToggle() {
	  document.querySelectorAll('.navbar-toggler[aria-controls]').forEach(toggler => {
	    const target = document.getElementById(toggler.getAttribute('aria-controls'));
	    if (!target) return;
	    toggler.addEventListener('click', () => {
	      const isOpen = target.classList.toggle('is-open');
	      toggler.setAttribute('aria-expanded', String(isOpen));
	    });
	    const close = () => {
	      target.classList.remove('is-open');
	      toggler.setAttribute('aria-expanded', 'false');
	    };

	    // Close after choosing a link only when the click won't leave the
	    // page (same-page anchors, or links that don't navigate). Links that
	    // navigate keep the menu open until the new page replaces this one —
	    // closing first flashed the current page before the next loaded.
	    target.querySelectorAll('a').forEach(link => {
	      link.addEventListener('click', event => {
	        const url = new URL(link.href, window.location.href);
	        const samePage = url.origin === window.location.origin && url.pathname === window.location.pathname && url.search === window.location.search;
	        const opensElsewhere = link.target === '_blank' || link.hasAttribute('download') || event.ctrlKey || event.metaKey || event.shiftKey;
	        if (samePage || opensElsewhere || !link.getAttribute('href')) {
	          close();
	        }
	      });
	    });

	    // Back/forward can restore this page from the bfcache with the menu
	    // still open from the click that left it.
	    window.addEventListener('pageshow', event => {
	      if (event.persisted) close();
	    });
	  });
	}

	/**
	 * Click-to-open nav dropdowns. Each dropdown-toggle button shows/hides its
	 * linked .dropdown-menu and keeps aria-expanded in sync. Clicking elsewhere,
	 * or pressing Escape, closes whatever is open — this is the entire
	 * replacement for hover-based submenus.
	 */
	function initNavDropdowns() {
	  const toggles = document.querySelectorAll('.dropdown-toggle[aria-controls]');
	  function close(toggle) {
	    const menu = document.getElementById(toggle.getAttribute('aria-controls'));
	    if (!menu) return;
	    menu.classList.remove('is-open');
	    toggle.setAttribute('aria-expanded', 'false');
	  }
	  function closeAllExcept(except) {
	    toggles.forEach(toggle => {
	      if (toggle !== except) close(toggle);
	    });
	  }
	  toggles.forEach(toggle => {
	    const menu = document.getElementById(toggle.getAttribute('aria-controls'));
	    if (!menu) return;
	    toggle.addEventListener('click', event => {
	      event.stopPropagation();
	      const isOpen = menu.classList.toggle('is-open');
	      toggle.setAttribute('aria-expanded', String(isOpen));
	      closeAllExcept(toggle);
	    });
	  });
	  document.addEventListener('click', event => {
	    if (event.target.closest('.dropdown-menu')) return;
	    closeAllExcept();
	  });
	  document.addEventListener('keydown', event => {
	    if (event.key !== 'Escape') return;
	    const openToggle = Array.from(toggles).find(toggle => toggle.getAttribute('aria-expanded') === 'true');
	    closeAllExcept();
	    if (openToggle) openToggle.focus();
	  });
	}

	/**
	 * Native <dialog> wiring — replaces Bootstrap's Modal component entirely.
	 * showModal()/close() do the heavy lifting (focus trap, Escape-to-close,
	 * ::backdrop); this just connects trigger/close buttons to a target dialog.
	 *
	 * Markup:
	 *   <button data-dialog-target="my-dialog">Open</button>
	 *   <dialog id="my-dialog">
	 *     <button data-dialog-close>Close</button>
	 *     ...
	 *   </dialog>
	 *
	 * A dialog containing <iframe data-src="..."> (click-to-play video embeds)
	 * only loads the iframe when the dialog opens — nothing is fetched or
	 * tracked until asked for — and unloads it again on close, so background
	 * playback stops the moment the modal closes.
	 */
	function initDialogs() {
	  document.querySelectorAll('[data-dialog-target]').forEach(trigger => {
	    const dialog = document.getElementById(trigger.getAttribute('data-dialog-target'));
	    if (!(dialog instanceof HTMLDialogElement)) return;
	    trigger.addEventListener('click', () => {
	      dialog.querySelectorAll('iframe[data-src]').forEach(frame => {
	        if (!frame.getAttribute('src')) frame.setAttribute('src', frame.getAttribute('data-src'));
	      });
	      dialog.showModal();
	    });
	    dialog.querySelectorAll('[data-dialog-close]').forEach(closeBtn => {
	      closeBtn.addEventListener('click', () => dialog.close());
	    });

	    // Click on the backdrop (the dialog element itself, outside its content) closes it.
	    dialog.addEventListener('click', event => {
	      if (event.target === dialog) dialog.close();
	    });

	    // Unload lazy iframes on close — removes the video from the page so
	    // playback (and tracking) stops, ready to load fresh next open.
	    dialog.addEventListener('close', () => {
	      dialog.querySelectorAll('iframe[data-src]').forEach(frame => {
	        frame.removeAttribute('src');
	      });
	    });
	  });
	}

	/**
	 * Bridges for span popover triggers.
	 *
	 * Popover triggers are <span>s, not <button>s — a button won't flow inline
	 * mid-sentence (it stays an atomic, centred box), while a span wraps with
	 * the surrounding text. Two gaps come with that, both bridged here and
	 * nothing else — Esc/outside-click/× dismiss stays fully native:
	 *
	 * - Click: only <button> invokers fire popovertarget natively, so span
	 *   clicks toggle the popover by hand. Native <button> triggers (e.g. the
	 *   × close buttons) are left to the platform.
	 * - Keyboard: buttons get Enter/Space free, spans don't — a focused span
	 *   trigger synthesises a click, which flows through the bridge above.
	 */
	function initPopovers() {
	  document.addEventListener('click', event => {
	    const trigger = event.target instanceof Element ? event.target.closest('[popovertarget]') : null;
	    if (!trigger || 'BUTTON' === trigger.tagName) {
	      return;
	    }
	    const popover = document.getElementById(trigger.getAttribute('popovertarget'));
	    if (popover instanceof HTMLElement && 'function' === typeof popover.togglePopover) {
	      popover.togglePopover();
	    }
	  });
	  document.addEventListener('keydown', event => {
	    if ('Enter' !== event.key && ' ' !== event.key) {
	      return;
	    }
	    const trigger = event.target instanceof Element ? event.target.closest('[popovertarget]') : null;
	    if (!trigger || 'BUTTON' === trigger.tagName) {
	      return;
	    }
	    event.preventDefault();
	    trigger.click();
	  });
	}

	/**
	 * Click-to-play video facades: thumbnail + play button swap for the real
	 * player on click. The iframe carries data-src only (same lazy pattern as
	 * dialog.js), so nothing is fetched until asked for; thumbnail and button
	 * hide while the frame unhides.
	 */
	function initVideoFacades() {
	  document.querySelectorAll('[data-video-facade]').forEach(root => {
	    const play = root.querySelector('[data-video-play]');
	    const frame = root.querySelector('[data-video-frame]');
	    if (!play || !frame) {
	      return;
	    }
	    play.addEventListener('click', () => {
	      const iframe = frame.querySelector('iframe[data-src]');
	      if (iframe && !iframe.getAttribute('src')) {
	        iframe.setAttribute('src', iframe.getAttribute('data-src'));
	      }
	      frame.hidden = false;
	      play.hidden = true;
	      const thumbnail = root.querySelector('[data-video-thumbnail]');
	      if (thumbnail) {
	        thumbnail.hidden = true;
	      }
	    }, {
	      once: true
	    });
	  });
	}

	/**
	 * Smooth scroll via Lenis, synced with GSAP ScrollTrigger through a single
	 * gsap-ticker-driven loop — this sync is the whole point: Lenis on its own
	 * rAF loop leaves ScrollTrigger reading native scroll positions that no
	 * longer match what's on screen, desyncing every scroll-driven trigger on
	 * the page. Self-guarding: no-ops if the Lenis global isn't present;
	 * reduced-motion visitors get native scrolling instead of a hijacked one.
	 */
	function initLenis() {
	  if (typeof window.Lenis === 'undefined') return;
	  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	  const lenis = new window.Lenis({
	    lerp: 0.1,
	    // Let the wheel scroll CookieYes' own scrollable panels (preference
	    // centre, banner) natively instead of scrolling the page beneath.
	    prevent: node => !!node.closest('.cky-modal, .cky-consent-container')
	  });
	  if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
	    try {
	      window.gsap.registerPlugin(window.ScrollTrigger);
	      lenis.on('scroll', window.ScrollTrigger.update);
	      window.gsap.ticker.add(time => {
	        lenis.raf(time * 1000);
	      });
	      window.gsap.ticker.lagSmoothing(0);
	      return;
	    } catch (error) {
	      // Fall through to a standalone rAF loop below.
	    }
	  }
	  function raf(time) {
	    lenis.raf(time);
	    requestAnimationFrame(raf);
	  }
	  requestAnimationFrame(raf);
	}

	// Keeps a fraction a hair away from 0 or 1 — the zoom formula below divides
	// by fraction and by (1 - fraction), which would divide by zero for a focal
	// point dragged exactly to an edge.
	function clampFraction(value) {
	  return Math.min(0.999, Math.max(0.001, value));
	}

	/**
	 * Primary Hero block: positions the background image so the chosen focal point
	 * lands exactly under the crosshair.
	 *
	 * Below 992px the crosshair sits at a fixed spot (horizontally centred, a
	 * fixed distance from the top — src/blocks/primary-hero.css) rather than at
	 * the focal point's own position. Moving an off-centre focal point to a
	 * *different* target spot means the image has to be shifted sideways
	 * within its box — plain object-fit: cover doesn't leave any room for that
	 * shift: it scales the image up only as far as needed to cover the
	 * container with zero slack in whichever axis isn't the limiting one, so
	 * asking it to shift in that axis ran the image off the edge and exposed a
	 * bare strip of the container behind it. The fix is exactly what it sounds
	 * like it should be — zoom in enough to create that slack — but "enough"
	 * depends on how far off-centre the focal point is and where it needs to
	 * end up, so it's computed per-axis from those two fractions rather than a
	 * flat extra multiplier (which would either still fall short for an
	 * extreme focal point, or zoom in needlessly far for a centred one).
	 */
	function requiredZoom(focal, target) {
	  const f = clampFraction(focal);
	  const t = clampFraction(target);
	  return Math.max(t / f, (1 - t) / (1 - f));
	}
	function layoutPrimaryHero(media) {
	  const background = media.querySelector('.hub-primary-hero__background');
	  if (!background) return;
	  const style = getComputedStyle(media);
	  const focalX = parseFloat(style.getPropertyValue('--focal-x')) || 0.5;
	  const focalY = parseFloat(style.getPropertyValue('--focal-y')) || 0.5;
	  const isSmall = window.matchMedia('(max-width: 991px)').matches;
	  const containerWidth = media.clientWidth;
	  const containerHeight = media.clientHeight;

	  // Below 992px the crosshair is top-anchored 2rem down (not centred),
	  // so the focal point lands at its vertical centre: 2rem plus half the
	  // rendered graphic height (min(440px, 90vw) wide at the svg's 631:473
	  // ratio — same geometry as the mobile padding in
	  // src/blocks/primary-hero.css, keep them in sync). Match that here (as
	  // fractions of the container, like focalX/focalY) so the image pans to
	  // keep the true focal point there.
	  const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
	  const targetXFraction = isSmall ? 0.5 : focalX;
	  const crosshairHeight = isSmall ? Math.min(440, containerWidth * 0.9) / (631 / 473) : 0;
	  const targetYFraction = isSmall ? (rootFontSize * 2 + crosshairHeight / 2) / containerHeight : focalY;

	  // Falls back to the hardcoded test asset's own 1169×780 until it loads.
	  const imageWidth = background.naturalWidth || 1169;
	  const imageHeight = background.naturalHeight || 780;

	  // Plain cover scale (uniform, so both axes use whichever is larger).
	  const coverScale = Math.max(containerWidth / imageWidth, containerHeight / imageHeight);
	  // Extra zoom needed on top of that so both axes have enough slack to
	  // actually shift the focal point to its target, not just cover the box.
	  const zoom = Math.max(requiredZoom(focalX, targetXFraction), requiredZoom(focalY, targetYFraction));
	  const scale = coverScale * zoom;
	  const scaledWidth = imageWidth * scale;
	  const scaledHeight = imageHeight * scale;
	  background.style.width = `${scaledWidth}px`;
	  background.style.height = `${scaledHeight}px`;
	  background.style.left = `${targetXFraction * containerWidth - focalX * scaledWidth}px`;
	  background.style.top = `${targetYFraction * containerHeight - focalY * scaledHeight}px`;
	}
	function initPrimaryHero() {
	  const mediaEls = document.querySelectorAll('.hub-primary-hero__media');
	  if (!mediaEls.length) return;
	  mediaEls.forEach(media => {
	    const background = media.querySelector('.hub-primary-hero__background');
	    if (background && !background.complete) {
	      background.addEventListener('load', () => layoutPrimaryHero(media));
	    }
	  });

	  // A window resize listener alone isn't enough: .hub-primary-hero__media
	  // is sized off the section's content (see primary-hero.css), so its own box
	  // can change size from things that aren't a viewport resize at all — a
	  // web font swapping in and reflowing the heading/intro, for instance.
	  // Missing one of those left the image sized/positioned for a container
	  // that had since grown, showing as a blank strip where the stale
	  // cover geometry fell short. ResizeObserver catches the container's
	  // actual size whenever it changes, for any reason, and (per spec) also
	  // fires once immediately on observe() — no separate initial call needed.
	  const resizeObserver = new ResizeObserver(entries => {
	    entries.forEach(entry => layoutPrimaryHero(entry.target));
	  });
	  mediaEls.forEach(media => resizeObserver.observe(media));
	}

	/**
	 * Secondary hero entrance: images start stacked dead-centre and unrotated,
	 * then spread to their coverflow spots while rotating into place. Final
	 * positions/angles are measured from the real layout (not hardcoded), so
	 * missing images or responsive sizes just work — rotation follows the CSS
	 * convention (left of centre positive, right negative, centred none).
	 *
	 * Non-primary images render with inline opacity: 0 (see render.php), so
	 * there's no flash of the finished layout before this runs — the timeline
	 * fades each one in as it starts moving. Reduced-motion / missing GSAP /
	 * register failure all reveal everything immediately instead; only a
	 * true no-JS visitor never gets the reveal, and keeps the primary image.
	 */
	function initSecondaryHero() {
	  const rows = document.querySelectorAll('.hub-secondary-hero__media');
	  if (!rows.length) return;
	  function revealAll() {
	    document.querySelectorAll('.hub-secondary-hero__image').forEach(img => {
	      img.style.opacity = '1';
	    });
	  }
	  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
	    revealAll();
	    return;
	  }
	  if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
	    revealAll();
	    return;
	  }
	  try {
	    window.gsap.registerPlugin(window.ScrollTrigger);
	  } catch (error) {
	    revealAll();
	    return;
	  }
	  rows.forEach(media => {
	    const imgs = [...media.querySelectorAll('.hub-secondary-hero__image')].filter(img => img.getBoundingClientRect().width > 0);
	    if (!imgs.length) return;
	    const mediaRect = media.getBoundingClientRect();
	    const centreX = mediaRect.left + mediaRect.width / 2;
	    const targets = imgs.map(img => {
	      const rect = img.getBoundingClientRect();
	      const dx = centreX - (rect.left + rect.width / 2);
	      const rotationY = Math.abs(dx) < 2 ? 0 : dx > 0 ? 30 : -30;
	      return {
	        img,
	        dx,
	        rotationY
	      };
	    });

	    // Stack everything first, then bloom centre-outward.
	    targets.forEach(({
	      img,
	      dx
	    }) => {
	      window.gsap.set(img, {
	        x: dx,
	        rotationY: 0
	      });
	    });
	    targets.sort((a, b) => Math.abs(a.dx) - Math.abs(b.dx));
	    const timeline = window.gsap.timeline({
	      scrollTrigger: {
	        trigger: media,
	        start: 'top 85%',
	        once: true
	      }
	    });
	    targets.forEach(({
	      img,
	      rotationY
	    }, i) => {
	      timeline.to(img, {
	        x: 0,
	        rotationY,
	        opacity: 1,
	        duration: 1.25,
	        ease: 'power3.out'
	      }, i * 0.1);
	    });
	  });

	  // Trigger positions measured above can be stale by the time late assets
	  // shift the page — refresh once everything has landed.
	  window.addEventListener('load', () => {
	    window.ScrollTrigger.refresh();
	  });
	}

	/**
	 * Cards Section entrance: on desktop the cards start stacked on the left
	 * underneath card 1, then deal out rightward in order when the row scrolls
	 * into view — card 2 slides out first, then card 3 from under it. Card 1
	 * never moves; it sits on top of the starting pile via explicit z-order,
	 * cleared once everything lands. Final positions are measured from the
	 * real layout (not hardcoded), so any card count or responsive width just
	 * works.
	 *
	 * Everything happens through gsap.set() inside the animated path, so
	 * reduced-motion / missing GSAP / register failure / no-JS all simply
	 * render the finished layout with nothing to reveal. Below 768px (the
	 * block's own stacking breakpoint — see src/blocks/cards-section.css)
	 * there is no animation at all, just the normal stacked cards.
	 */
	function initCardsSections() {
	  const rows = document.querySelectorAll('.hub-cards-section__cards');

	  // Clear the parse-time pre-stack first (see inline script in render.php)
	  // — every early return below must leave the finished layout behind.
	  rows.forEach(row => {
	    row.querySelectorAll('.hub-cards-section__card').forEach(card => {
	      card.style.transform = '';
	      card.style.zIndex = '';
	    });
	  });
	  if (window.matchMedia('(max-width: 767px)').matches) {
	    return;
	  }
	  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
	    return;
	  }
	  if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
	    return;
	  }
	  try {
	    window.gsap.registerPlugin(window.ScrollTrigger);
	  } catch (error) {
	    return;
	  }
	  rows.forEach(row => {
	    const cards = [...row.querySelectorAll('.hub-cards-section__card')].filter(card => card.getBoundingClientRect().width > 0);
	    if (cards.length < 2) return;
	    const firstRect = cards[0].getBoundingClientRect();
	    const firstCentreX = firstRect.left + firstRect.width / 2;
	    const targets = cards.map(card => {
	      const rect = card.getBoundingClientRect();
	      return {
	        card,
	        dx: firstCentreX - (rect.left + rect.width / 2)
	      };
	    });

	    // Pile everything under card 1 (first on top), then deal out in
	    // DOM order — card 2 slides out, then card 3 from under it.
	    targets.forEach(({
	      card,
	      dx
	    }, i) => {
	      window.gsap.set(card, {
	        x: dx,
	        zIndex: targets.length - i
	      });
	    });
	    const timeline = window.gsap.timeline({
	      scrollTrigger: {
	        trigger: row,
	        start: 'top 85%',
	        once: true
	      }
	    });
	    targets.forEach(({
	      card
	    }, i) => {
	      if (0 === i) return;
	      timeline.to(card, {
	        x: 0,
	        duration: 1,
	        ease: 'power3.out'
	      }, (i - 1) * 0.25);
	    });
	    timeline.set(cards, {
	      clearProps: 'zIndex'
	    });
	  });

	  // Trigger positions measured above can be stale by the time late assets
	  // shift the page — refresh once everything has landed.
	  window.addEventListener('load', () => {
	    window.ScrollTrigger.refresh();
	  });
	}

	/**
	 * 3 Points fade-in: each numbered .hub-3-points__point fades in
	 * consecutively when its row scrolls into view (covers both HUB 3 Points
	 * and HUB 3 Points Hero — they share the markup). Only the numbered
	 * variant animates — a point showing a big stat renders as-is. Numbered
	 * points start at opacity 0 from CSS gated on scripting:enabled (see
	 * src/blocks/3-points.css), so reduced-motion / missing GSAP / register
	 * failure just clear back to visible instead of animating; no-JS keeps
	 * the finished layout with nothing to reveal.
	 */
	function initThreePoints() {
	  const rows = document.querySelectorAll('.hub-3-points__points');
	  if (!rows.length) return;
	  function revealAll() {
	    document.querySelectorAll('.hub-3-points__point').forEach(point => {
	      point.style.opacity = '1';
	    });
	  }
	  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
	    revealAll();
	    return;
	  }
	  if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
	    revealAll();
	    return;
	  }
	  try {
	    window.gsap.registerPlugin(window.ScrollTrigger);
	  } catch (error) {
	    revealAll();
	    return;
	  }
	  rows.forEach(row => {
	    const points = [...row.querySelectorAll('.hub-3-points__point')].filter(point => point.getBoundingClientRect().width > 0 && point.querySelector(':scope > .number'));
	    if (!points.length) return;
	    const timeline = window.gsap.timeline({
	      scrollTrigger: {
	        trigger: row,
	        start: 'top 85%',
	        once: true
	      }
	    });
	    timeline.to(points, {
	      opacity: 1,
	      duration: 0.8,
	      ease: 'power2.out',
	      stagger: 0.2
	    });
	  });

	  // Trigger positions measured above can be stale by the time late assets
	  // shift the page — refresh once everything has landed.
	  window.addEventListener('load', () => {
	    window.ScrollTrigger.refresh();
	  });
	}

	/**
	 * Timeline slider arrows: each click lands the next (or previous) card
	 * exactly on the track's left padding edge — computed from live geometry,
	 * not by nudging a fixed card width, so partially-scrolled positions still
	 * resolve to a clean card. Includes disabled states at each end. Reduced
	 * motion gets instant jumps instead of smooth scrolling.
	 */
	function initTimelines() {
	  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	  const behavior = reduceMotion ? 'auto' : 'smooth';
	  document.querySelectorAll('.hub-timeline__track-wrap').forEach(wrap => {
	    const track = wrap.querySelector('.hub-timeline__track');
	    const prev = wrap.querySelector('.hub-timeline__prev');
	    const next = wrap.querySelector('.hub-timeline__next');
	    if (!track || !prev || !next) return;
	    const padStart = () => parseFloat(getComputedStyle(track).paddingInlineStart) || 0;

	    // The scrollLeft that would park this slide on the padding edge.
	    const slideScroll = slide => {
	      const trackRect = track.getBoundingClientRect();
	      const slideRect = slide.getBoundingClientRect();
	      return track.scrollLeft + (slideRect.left - trackRect.left) - padStart();
	    };
	    const slides = () => [...track.querySelectorAll('.hub-timeline__slide')];
	    const syncDisabled = () => {
	      const max = track.scrollWidth - track.clientWidth;
	      prev.disabled = track.scrollLeft <= 1;
	      next.disabled = track.scrollLeft >= max - 1;
	    };
	    prev.addEventListener('click', () => {
	      const current = track.scrollLeft;
	      const target = [...slides()].reverse().find(slide => slideScroll(slide) < current - 1);
	      track.scrollTo({
	        left: target ? slideScroll(target) : 0,
	        behavior
	      });
	    });
	    next.addEventListener('click', () => {
	      const current = track.scrollLeft;
	      const target = slides().find(slide => slideScroll(slide) > current + 1);
	      if (target) {
	        track.scrollTo({
	          left: slideScroll(target),
	          behavior
	        });
	      }
	    });
	    track.addEventListener('scroll', syncDisabled, {
	      passive: true
	    });
	    syncDisabled();
	  });
	}

	/**
	 * Learning grid "load more": appends further 3-card rows from the core
	 * posts endpoint, honouring the initial server-rendered offset (first two
	 * cards plus the first row of three). render.php only prints the button
	 * when data-total (WP_Query::found_posts) exceeds the initial offset, and
	 * here the button is hidden for good as soon as `offset` reaches that
	 * known total — no trailing fetch needed just to learn there's nothing
	 * left. Card markup mirrors hub_gsct2026_learning_card() in
	 * inc/helpers.php — keep the two in sync.
	 */
	function initLearningGrids() {
	  document.querySelectorAll('.hub-learning-posts-grid__grid').forEach(grid => {
	    const button = grid.parentElement.querySelector('.hub-learning-posts-grid__more');
	    if (!button) return;
	    const categoryId = grid.getAttribute('data-category');
	    const perPage = parseInt(grid.getAttribute('data-per-page') || '3', 10);
	    const total = parseInt(grid.getAttribute('data-total') || '0', 10);
	    let offset = parseInt(grid.getAttribute('data-offset') || '0', 10);
	    if (!categoryId || offset >= total) {
	      button.hidden = true;
	      return;
	    }
	    const decodeEntities = text => {
	      const area = document.createElement('textarea');
	      area.innerHTML = text || '';
	      return area.value;
	    };

	    // Everything interpolated below is admin-authored REST content, but
	    // decodeEntities() turns entities back into live characters (a title
	    // containing "<3" would parse as markup), so re-escape on the way
	    // into innerHTML — mirrors esc_html()/esc_url() server-side.
	    const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({
	      '&': '&amp;',
	      '<': '&lt;',
	      '>': '&gt;',
	      '"': '&quot;',
	      "'": '&#39;'
	    })[c]);
	    const words = (html, count) => {
	      const text = (html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
	      const parts = text.split(' ').filter(Boolean);
	      return parts.length > count ? parts.slice(0, count).join(' ') + '…' : parts.join(' ');
	    };
	    const formatDate = iso => {
	      // Built by hand, not Intl: en-GB abbreviates September as "Sept",
	      // and the site standard is DD Mon YYYY (02 Nov 2026).
	      const date = new Date(iso);
	      if (Number.isNaN(date.getTime())) return '';
	      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	      return `${String(date.getDate()).padStart(2, '0')} ${months[date.getMonth()]} ${date.getFullYear()}`;
	    };
	    const cardHtml = post => {
	      const terms = ((post._embedded || {})['wp:term'] || []).flat();
	      const cat = terms.find(term => term.taxonomy === 'category' && term.slug !== 'uncategorized');
	      const media = ((post._embedded || {})['wp:featuredmedia'] || [])[0] || null;
	      const title = decodeEntities(post.title?.rendered || '');
	      const thumb = media ? `<img src="${esc(media.source_url)}" alt="${esc(title)}">` : '';
	      const excerpt = words(post.excerpt?.rendered || '', 25);
	      return `<div class="col-12 col-md-6 col-lg-4">` + `<a class="hub-insight-card post-${post.id} type-post status-publish" href="${esc(post.link)}">` + `<div class="hub-insight-card__media${thumb ? '' : ' hub-insight-card__media--empty'}">${thumb}` + (cat ? `<span class="hub-insight-card__badge">${esc(decodeEntities(cat.name))}</span>` : '') + `</div>` + `<p class="hub-insight-card__meta">${esc(formatDate(post.date))} · Article</p>` + `<h2 class="hub-insight-card__title h3-data-m">${esc(title)}</h2>` + (excerpt ? `<p class="hub-insight-card__excerpt text-body">${esc(excerpt)}</p>` : '') + `</a></div>`;
	    };
	    button.addEventListener('click', () => {
	      button.disabled = true;
	      const remaining = Math.min(perPage, total - offset);
	      const url = `/wp-json/wp/v2/posts?categories=${categoryId}&per_page=${remaining}&offset=${offset}` + `&_fields=id,link,title,date,excerpt,_links,_embedded&_embed=wp:term,wp:featuredmedia`;
	      fetch(url).then(response => {
	        if (!response.ok) throw new Error(`posts fetch failed: ${response.status}`);
	        return response.json().then(posts => ({
	          posts
	        }));
	      }).then(({
	        posts
	      }) => {
	        posts.forEach(post => {
	          grid.insertAdjacentHTML('beforeend', cardHtml(post));
	        });
	        offset += posts.length;
	        if (offset >= total || posts.length < remaining) {
	          button.hidden = true;
	        } else {
	          button.disabled = false;
	        }
	      }).catch(() => {
	        button.disabled = false;
	      });
	    });
	  });
	}

	/**
	 * Insights listing "see more" (index.php, blog home + category archives):
	 * appends up to 10 further posts per click from the core posts endpoint,
	 * honouring the server-rendered offset/total on [data-insights-grid].
	 * The button only prints server-side when data-total exceeds the initial
	 * offset, and here it hides for good once `offset` reaches that total.
	 * Card markup mirrors the standard (non-featured) index.php card — keep
	 * the two in sync. Shares the esc/words/formatDate approach of
	 * learning-posts-grid.js.
	 */
	function initInsightsMore() {
	  document.querySelectorAll('[data-insights-grid]').forEach(grid => {
	    const button = grid.parentElement.querySelector('[data-insights-more]');
	    if (!button) return;
	    const categoryId = grid.getAttribute('data-category');
	    const perPage = parseInt(grid.getAttribute('data-per-page') || '10', 10);
	    const total = parseInt(grid.getAttribute('data-total') || '0', 10);
	    const restBase = grid.getAttribute('data-rest') || '/wp-json/wp/v2/posts';
	    let offset = parseInt(grid.getAttribute('data-offset') || '0', 10);
	    if (offset >= total) {
	      button.hidden = true;
	      return;
	    }
	    const decodeEntities = text => {
	      const area = document.createElement('textarea');
	      area.innerHTML = text || '';
	      return area.value;
	    };

	    // Everything interpolated below is admin-authored REST content, but
	    // decodeEntities() turns entities back into live characters (a title
	    // containing "<3" would parse as markup), so re-escape on the way
	    // into innerHTML — mirrors esc_html()/esc_url() server-side.
	    const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({
	      '&': '&amp;',
	      '<': '&lt;',
	      '>': '&gt;',
	      '"': '&quot;',
	      "'": '&#39;'
	    })[c]);
	    const words = (html, count) => {
	      const text = (html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
	      const parts = text.split(' ').filter(Boolean);
	      return parts.length > count ? parts.slice(0, count).join(' ') + '…' : parts.join(' ');
	    };
	    const formatDate = iso => {
	      // Built by hand, not Intl: en-GB abbreviates September as "Sept",
	      // and the site standard is DD Mon YYYY (02 Nov 2026).
	      const date = new Date(iso);
	      if (Number.isNaN(date.getTime())) return '';
	      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	      return `${String(date.getDate()).padStart(2, '0')} ${months[date.getMonth()]} ${date.getFullYear()}`;
	    };
	    const cardHtml = post => {
	      const terms = ((post._embedded || {})['wp:term'] || []).flat();
	      const cat = terms.find(term => term.taxonomy === 'category' && term.slug !== 'uncategorized');
	      const media = ((post._embedded || {})['wp:featuredmedia'] || [])[0] || null;
	      const title = decodeEntities(post.title?.rendered || '');
	      const thumb = media ? `<img src="${esc(media.source_url)}" alt="${esc(title)}">` : '';
	      const excerpt = words(post.excerpt?.rendered || '', 25);
	      return `<div class="col-12 col-md-6 col-lg-4">` + `<a class="hub-insight-card post-${post.id} type-post status-publish" href="${esc(post.link)}">` + `<div class="hub-insight-card__media${thumb ? '' : ' hub-insight-card__media--empty'}">${thumb}` + (cat ? `<span class="hub-insight-card__badge">${esc(decodeEntities(cat.name))}</span>` : '') + `</div>` + `<p class="hub-insight-card__meta">${esc(formatDate(post.date))} · Article</p>` + `<h2 class="hub-insight-card__title h3-data-m">${esc(title)}</h2>` + (excerpt ? `<p class="hub-insight-card__excerpt text-body">${esc(excerpt)}</p>` : '') + `</a></div>`;
	    };
	    button.addEventListener('click', () => {
	      button.disabled = true;
	      const remaining = Math.min(perPage, total - offset);
	      const url = `${restBase}?orderby=date&order=desc&per_page=${remaining}&offset=${offset}` + (categoryId ? `&categories=${encodeURIComponent(categoryId)}` : '') + `&_fields=id,link,title,date,excerpt,_links,_embedded&_embed=wp:term,wp:featuredmedia`;
	      fetch(url).then(response => {
	        if (!response.ok) throw new Error(`posts fetch failed: ${response.status}`);
	        return response.json().then(posts => ({
	          posts
	        }));
	      }).then(({
	        posts
	      }) => {
	        posts.forEach(post => {
	          grid.insertAdjacentHTML('beforeend', cardHtml(post));
	        });
	        offset += posts.length;
	        if (offset >= total || posts.length < remaining) {
	          button.hidden = true;
	        } else {
	          button.disabled = false;
	        }
	      }).catch(() => {
	        button.disabled = false;
	      });
	    });
	  });
	}

	/**
	 * Post search (Insights index, Learning posts grid). Typing swaps the card
	 * grid for a list of matching articles — title, date · category and a
	 * snippet around the match, with the searched words wrapped in <mark> —
	 * fetched from hub/v1/post-search (inc/post-search.php). Clearing the box
	 * restores the grid. Which view to hide and where to put results travel as
	 * data attributes on the input ([data-post-search]).
	 */
	function initPostSearch() {
	  document.querySelectorAll('[data-post-search]').forEach(input => {
	    const results = document.querySelector(input.getAttribute('data-results') || '');
	    const hideSelector = input.getAttribute('data-hide') || '';
	    const endpoint = input.getAttribute('data-endpoint');
	    const initialCategory = input.getAttribute('data-category') || '0';
	    let category = initialCategory;
	    const pills = Array.from(document.querySelectorAll((input.getAttribute('data-filters') || '') + ' [data-cat-id]'));
	    if (!results || !endpoint) {
	      return;
	    }
	    const hidden = new Map();
	    let timer = null;
	    let pending = null;
	    const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	    const highlight = (el, text, words) => {
	      el.textContent = '';
	      if (!words.length) {
	        el.textContent = text;
	        return;
	      }
	      text.split(new RegExp('(' + words.map(escapeRegExp).join('|') + ')', 'i')).forEach((part, index) => {
	        if (index % 2) {
	          const mark = document.createElement('mark');
	          mark.textContent = part;
	          el.appendChild(mark);
	        } else if (part) {
	          el.appendChild(document.createTextNode(part));
	        }
	      });
	    };
	    const setView = searching => {
	      document.querySelectorAll(hideSelector).forEach(el => {
	        if (searching) {
	          if (!hidden.has(el)) {
	            hidden.set(el, el.hidden);
	          }
	          el.hidden = true;
	        } else if (hidden.has(el)) {
	          el.hidden = hidden.get(el);
	          hidden.delete(el);
	        }
	      });
	      results.hidden = !searching;
	    };
	    const render = (items, query) => {
	      const words = query.split(/\s+/).filter(word => word.length > 1);
	      results.textContent = '';
	      const status = document.createElement('p');
	      status.className = 'hub-post-results__status';
	      status.setAttribute('role', 'status');
	      status.textContent = items.length ? `${items.length} ${1 === items.length ? 'article' : 'articles'} found` : 'No articles found. Try different keywords.';
	      results.appendChild(status);
	      if (!items.length) {
	        return;
	      }
	      const list = document.createElement('ul');
	      list.className = 'hub-post-results__list';
	      items.forEach(item => {
	        const li = document.createElement('li');
	        li.className = 'hub-post-results__item';
	        const meta = document.createElement('p');
	        meta.className = 'hub-post-results__meta';
	        meta.textContent = [item.date, item.category].filter(Boolean).join(' · ');
	        const title = document.createElement('h3');
	        title.className = 'hub-post-results__title h3-data-m';
	        const link = document.createElement('a');
	        link.href = item.url;
	        highlight(link, item.title, words);
	        title.appendChild(link);
	        li.append(meta, title);
	        if (item.snippet) {
	          const snippet = document.createElement('p');
	          snippet.className = 'hub-post-results__snippet';
	          highlight(snippet, item.snippet, words);
	          li.appendChild(snippet);
	        }
	        list.appendChild(li);
	      });
	      results.appendChild(list);
	    };
	    const setCategory = id => {
	      category = id;
	      pills.forEach(pill => {
	        const on = pill.getAttribute('data-cat-id') === id;
	        pill.classList.toggle('is-active', on);
	        if (on) {
	          pill.setAttribute('aria-current', 'page');
	        } else {
	          pill.removeAttribute('aria-current');
	        }
	      });
	    };
	    const run = () => {
	      const query = input.value.trim();
	      pending?.abort();
	      if (query.length < 2) {
	        results.removeAttribute('aria-busy');
	        setView(false);

	        // Back to the page's own category once the search is cleared.
	        if (category !== initialCategory) {
	          setCategory(initialCategory);
	        }
	        return;
	      }
	      pending = new AbortController();
	      results.setAttribute('aria-busy', 'true');
	      fetch(`${endpoint}?q=${encodeURIComponent(query)}&category=${encodeURIComponent(category)}`, {
	        signal: pending.signal
	      }).then(response => response.ok ? response.json() : null).then(data => {
	        if (!data) {
	          return;
	        }
	        render(data.results || [], query);
	        setView(true);
	        results.removeAttribute('aria-busy');
	      }).catch(error => {
	        if ('AbortError' !== error.name) {
	          results.removeAttribute('aria-busy');
	        }
	      });
	    };

	    // While there's a search term the pills narrow it (links otherwise).
	    pills.forEach(pill => {
	      pill.addEventListener('click', event => {
	        if (input.value.trim().length < 2) {
	          return;
	        }
	        event.preventDefault();
	        setCategory(pill.getAttribute('data-cat-id') || '0');
	        run();
	      });
	    });
	    input.addEventListener('input', () => {
	      clearTimeout(timer);
	      if (input.value.trim().length < 2) {
	        run();
	        return;
	      }
	      timer = setTimeout(run, 250);
	    });
	  });
	}

	/**
	 * Share buttons ([data-share]) — the icon-only share control on single posts.
	 *
	 * Uses the Web Share API where the browser offers it (mobile), otherwise
	 * copies the article URL to the clipboard with a brief "Copied" confirmation.
	 * No share-provider links are rendered: nothing to style per network, no
	 * third-party endpoints, and it degrades to a plain copy on desktop.
	 */
	function initShareButtons() {
	  const buttons = document.querySelectorAll('[data-share]');
	  buttons.forEach(button => {
	    button.addEventListener('click', async () => {
	      const url = button.getAttribute('data-share-url') || window.location.href;
	      const title = button.getAttribute('data-share-title') || document.title;
	      if (navigator.share) {
	        try {
	          await navigator.share({
	            title,
	            url
	          });
	        } catch (err) {
	          // User dismissed the sheet — not an error.
	        }
	        return;
	      }
	      let copied = false;
	      if (navigator.clipboard) {
	        try {
	          await navigator.clipboard.writeText(url);
	          copied = true;
	        } catch (err) {
	          copied = false;
	        }
	      }
	      if (!copied) {
	        const input = document.createElement('textarea');
	        input.value = url;
	        input.setAttribute('readonly', '');
	        input.style.position = 'absolute';
	        input.style.left = '-9999px';
	        document.body.appendChild(input);
	        input.select();
	        try {
	          copied = document.execCommand('copy');
	        } catch (err) {
	          copied = false;
	        }
	        document.body.removeChild(input);
	      }
	      if (!copied) {
	        return;
	      }
	      const originalLabel = button.getAttribute('aria-label');
	      button.classList.add('is-copied');
	      button.setAttribute('aria-label', 'Link copied to clipboard');
	      window.setTimeout(() => {
	        button.classList.remove('is-copied');
	        if (originalLabel) {
	          button.setAttribute('aria-label', originalLabel);
	        }
	      }, 2000);
	    });
	  });
	}

	/**
	 * Swipe-carousel dots for card tracks. Each section's dots mirror its
	 * swipe track: tapping a dot scrolls to that card, and scrolling updates
	 * the active dot. Desktop shows a plain grid (no overflow), so the dots
	 * stay hidden there and this is a no-op. Scopes to Related Insights
	 * sections plus any [data-hub-carousel] group (e.g. HUB Latest Posts and
	 * Documents), with cards found by [data-hub-carousel-card].
	 */
	function initRelatedInsights() {
	  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	  document.querySelectorAll('.hub-related-insights, [data-hub-carousel]').forEach(section => {
	    const track = section.querySelector('.hub-related-insights__track, [data-hub-carousel-track]');
	    const cards = Array.from(section.querySelectorAll('[data-hub-carousel-card]'));
	    const dots = Array.from(section.querySelectorAll('[data-hub-related-dot]'));
	    if (!track || cards.length === 0 || dots.length === 0) return;
	    const setActive = index => {
	      dots.forEach((dot, i) => {
	        dot.classList.toggle('is-active', i === index);
	      });
	    };
	    dots.forEach((dot, index) => {
	      dot.addEventListener('click', () => {
	        track.scrollTo({
	          left: cards[index].offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft),
	          behavior: reduceMotion ? 'auto' : 'smooth'
	        });
	      });
	    });
	    let ticking = false;
	    track.addEventListener('scroll', () => {
	      if (ticking) return;
	      ticking = true;
	      window.requestAnimationFrame(() => {
	        let nearest = 0;
	        let nearestDistance = Infinity;
	        cards.forEach((card, index) => {
	          const distance = Math.abs(card.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft) - track.scrollLeft);
	          if (distance < nearestDistance) {
	            nearestDistance = distance;
	            nearest = index;
	          }
	        });
	        setActive(nearest);
	        ticking = false;
	      });
	    }, {
	      passive: true
	    });
	  });
	}

	/**
	 * Holdings block: exclusion toggle plus column-width locking. The toggle
	 * keeps exactly the first 10 rows visible, either unfiltered or skipping
	 * rows tagged data-hub-holdings-excluded (sector 'Collective
	 * investments'). Widths are locked as percentages derived from the full
	 * row set, so they stay fluid with the viewport yet identical filtered or
	 * unfiltered. Scoped per section so multiple holdings blocks never
	 * interfere.
	 */
	function lockColumnWidths(section) {
	  const table = section.querySelector('.hub-holdings__table');
	  const headCells = Array.from(section.querySelectorAll('.hub-holdings__table thead th'));
	  if (!table || !headCells.length) {
	    return;
	  }
	  const rows = Array.from(section.querySelectorAll('.hub-holdings__table tbody tr'));

	  // Reveal every row so the measured widths account for the full content
	  // set — not just the 10 currently visible — then restore. Synchronous,
	  // so nothing paints mid-way. Percentages keep the columns fluid with
	  // the viewport while staying identical filtered or unfiltered.
	  const hidden = rows.filter(row => row.hidden);
	  hidden.forEach(row => {
	    row.hidden = false;
	  });
	  const tableWidth = table.getBoundingClientRect().width;
	  const widths = headCells.map(th => th.getBoundingClientRect().width);
	  hidden.forEach(row => {
	    row.hidden = true;
	  });

	  // Bail on a zero render (block inside a hidden container etc.) rather
	  // than locking everything to 0.
	  if (!tableWidth || widths.some(width => !width)) {
	    return;
	  }
	  headCells.forEach((th, index) => {
	    th.style.width = `${widths[index] / tableWidth * 100}%`;
	  });
	}
	function initHoldings() {
	  document.querySelectorAll('.hub-holdings').forEach(section => {
	    lockColumnWidths(section);

	    // Re-lock once webfonts settle — a late font swap can change text
	    // widths after the first lock.
	    if (document.fonts && document.fonts.ready) {
	      document.fonts.ready.then(() => lockColumnWidths(section));
	    }
	    const toggle = section.querySelector('.hub-holdings__toggle');
	    if (!toggle) {
	      return;
	    }
	    const rows = Array.from(section.querySelectorAll('.hub-holdings__table tbody tr'));
	    const apply = excluding => {
	      let shown = 0;
	      rows.forEach(row => {
	        if (excluding && row.hasAttribute('data-hub-holdings-excluded')) {
	          row.hidden = true;
	          row.classList.remove('is-alt');
	          return;
	        }
	        if (shown < 10) {
	          row.hidden = false;
	          shown += 1;
	          const rank = row.querySelector('.hub-holdings__rank-col');
	          if (rank) {
	            rank.textContent = String(shown);
	          }
	          row.classList.toggle('is-alt', 0 === shown % 2);
	        } else {
	          row.hidden = true;
	          row.classList.remove('is-alt');
	        }
	      });
	    };
	    toggle.addEventListener('click', () => {
	      const excluding = 'true' !== toggle.getAttribute('aria-pressed');
	      toggle.setAttribute('aria-pressed', String(excluding));
	      apply(excluding);
	    });
	  });
	}

	/**
	 * Geographic allocation doughnuts ([data-geo-chart]) — reads labels, values
	 * and slice colours from the canvas's own data attributes (rendered by the
	 * HUB Holdings Geographic Chart block) and draws a Chart.js doughnut. No
	 * legend (the sibling table is the legend); tooltips read "Region: x.x%".
	 * Silently skips everything if the vendored Chart.js global isn't there.
	 */
	function initGeoCharts() {
	  if (typeof window.Chart === 'undefined') {
	    return;
	  }
	  document.querySelectorAll('[data-geo-chart]').forEach(canvas => {
	    let labels = [];
	    let values = [];
	    let colors = [];
	    try {
	      labels = JSON.parse(canvas.getAttribute('data-labels') || '[]');
	      values = JSON.parse(canvas.getAttribute('data-values') || '[]');
	      colors = JSON.parse(canvas.getAttribute('data-colors') || '[]');
	    } catch (err) {
	      return;
	    }
	    if (!labels.length || !values.length) {
	      return;
	    }
	    new window.Chart(canvas, {
	      type: 'doughnut',
	      data: {
	        labels,
	        datasets: [{
	          data: values,
	          backgroundColor: colors,
	          borderColor: '#ffffff',
	          borderWidth: 2
	        }]
	      },
	      options: {
	        responsive: true,
	        maintainAspectRatio: true,
	        cutout: '70%',
	        plugins: {
	          legend: {
	            display: false
	          },
	          tooltip: {
	            callbacks: {
	              label: context => ` ${context.parsed}%`
	            }
	          }
	        }
	      }
	    });
	  });
	}

	/**
	 * Return performance bar chart ([data-return-chart]) — reads period
	 * labels and per-leg datasets from the canvas's own data attributes
	 * (rendered by the HUB Return Performance block from its hand-entered
	 * cumulative values) and draws a grouped Chart.js bar chart. Legend is
	 * hand-rendered HTML beside the canvas; the tooltip is Chart.js's own,
	 * skinned light. Silently skips everything if the vendored Chart.js
	 * global isn't there.
	 */
	function initReturnPerformance() {
	  if (typeof window.Chart === 'undefined') {
	    return;
	  }
	  const periodNames = {
	    '1M': '1 MONTH',
	    YTD: 'YEAR TO DATE',
	    '1Y': '1 YEAR',
	    '3Y': '3 YEARS',
	    '5Y': '5 YEARS'
	  };
	  document.querySelectorAll('[data-return-chart]').forEach(canvas => {
	    let labels = [];
	    let datasets = [];
	    try {
	      labels = JSON.parse(canvas.getAttribute('data-labels') || '[]');
	      datasets = JSON.parse(canvas.getAttribute('data-datasets') || '[]');
	    } catch (err) {
	      return;
	    }
	    if (!labels.length || !datasets.length) {
	      return;
	    }
	    new window.Chart(canvas, {
	      type: 'bar',
	      data: {
	        labels,
	        datasets: datasets.map(set => ({
	          label: set.label,
	          data: set.data,
	          backgroundColor: set.color,
	          borderRadius: 3,
	          borderSkipped: 'start',
	          categoryPercentage: 0.6,
	          barPercentage: 0.7
	        }))
	      },
	      options: {
	        responsive: true,
	        maintainAspectRatio: false,
	        plugins: {
	          legend: {
	            display: false
	          },
	          tooltip: {
	            backgroundColor: '#ffffff',
	            titleColor: '#1e1e1e',
	            bodyColor: '#1e1e1e',
	            borderColor: '#e0e0e0',
	            borderWidth: 1,
	            padding: 12,
	            displayColors: true,
	            boxPadding: 4,
	            callbacks: {
	              title: items => periodNames[items[0].label] || items[0].label,
	              label: context => ` ${context.dataset.label} ${Number(context.parsed.y).toFixed(2)}%`,
	              labelColor: context => ({
	                borderColor: context.dataset.backgroundColor,
	                backgroundColor: context.dataset.backgroundColor
	              })
	            }
	          }
	        },
	        scales: {
	          x: {
	            grid: {
	              display: false
	            }
	          },
	          y: {
	            beginAtZero: true,
	            ticks: {
	              // Fixed 10-point lattice (always a multiple of
	              // 10, so 0% is unavoidably a tick) with auto-skip
	              // off: at 210px tall the auto lattice anchors at
	              // the data min instead (-5, 5, 15…) and the
	              // render pass then drops every other tick,
	              // deleting the 0% baseline the bars hang off.
	              stepSize: 10,
	              autoSkip: false,
	              callback: value => `${value}%`
	            },
	            grid: {
	              color: '#e5e5e5'
	            }
	          }
	        }
	      }
	    });
	  });
	}

	/**
	 * Document library filtering ([data-doc-row]) — one category pill at a
	 * time (toggle off by clicking again), overflow categories under the More
	 * dropdown, and a keyword search. Which pills show is rebalanced from the
	 * available width on load, resize and font settle (the server split is only
	 * the no-JS fallback). The search matches titles instantly and, after a
	 * short pause, asks the hub/v1/doc-search endpoint which documents contain
	 * the words in their file text (shown with a snippet). Everything combines
	 * client-side with no reload; visible rows are re-striped and re-counted
	 * on every pass. Scoped per section so multiple libraries never interfere.
	 *
	 * A filtered view is linkable: ?dl_cat=<category slug>&dl_q=<keywords>
	 * pre-applies on load, and the address bar follows the filters (replaceState)
	 * so the current view can be copied. (Not doc_category — that is the
	 * taxonomy's query var and would turn the page into a term archive.)
	 */
	function initDocumentLibraries() {
	  document.querySelectorAll('.hub-document-library').forEach(section => {
	    const rows = Array.from(section.querySelectorAll('[data-doc-row]'));
	    const empty = section.querySelector('[data-doc-empty]');
	    const search = section.querySelector('[data-document-library-search]');
	    const clear = section.querySelector('[data-document-library-clear]');
	    const pills = Array.from(section.querySelectorAll('.hub-document-library__pill[data-cat]'));
	    const more = section.querySelector('.hub-document-library__more');
	    const toggle = section.querySelector('.hub-document-library__more-toggle');
	    const menu = section.querySelector('.hub-document-library__menu');
	    const menuItems = menu ? Array.from(menu.querySelectorAll('.hub-document-library__menu-item')) : [];
	    if (0 === rows.length) {
	      return;
	    }
	    const endpoint = section.getAttribute('data-search-endpoint');
	    let activeCat = '';
	    let contentHits = new Map();
	    let contentQuery = '';
	    let pending = null;
	    let timer = null;
	    const setPressed = (button, on) => {
	      button.classList.toggle('active', on);
	      button.setAttribute('aria-pressed', String(on));
	    };

	    // The menu opens under the More button, which usually sits at the far
	    // right of the row, so shift it just far enough to stay inside the
	    // viewport (one rem of breathing room each side). Measured from its
	    // natural left:0 position every time, so a resize while open re-fits.
	    const fitMenu = () => {
	      if (!menu || menu.hidden) {
	        return;
	      }
	      menu.style.left = '';
	      const rect = menu.getBoundingClientRect();
	      const viewport = document.documentElement.clientWidth;
	      const margin = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
	      let shift = 0;
	      if (rect.right > viewport - margin) {
	        shift = viewport - margin - rect.right;
	      }
	      if (rect.left + shift < margin) {
	        shift = margin - rect.left;
	      }
	      if (0 !== shift) {
	        menu.style.left = `${shift}px`;
	      }
	    };
	    const closeMenu = () => {
	      if (!menu || !toggle || menu.hidden) {
	        return;
	      }
	      menu.hidden = true;
	      toggle.setAttribute('aria-expanded', 'false');
	    };
	    const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

	    // Snippet under the title, with the searched words wrapped in <mark>.
	    const setSnippet = (row, text, query) => {
	      const cell = row.querySelector('td');
	      let el = row.querySelector('.hub-document-library__snippet');
	      if (!cell) {
	        return;
	      }
	      if (!text) {
	        el?.remove();
	        return;
	      }
	      if (!el) {
	        el = document.createElement('p');
	        el.className = 'hub-document-library__snippet';
	        cell.appendChild(el);
	      }
	      el.textContent = '';
	      const words = query.split(/\s+/).filter(word => word.length > 1);
	      const parts = words.length ? text.split(new RegExp('(' + words.map(escapeRegExp).join('|') + ')', 'i')) : [text];
	      parts.forEach((part, index) => {
	        if (index % 2) {
	          const mark = document.createElement('mark');
	          mark.textContent = part;
	          el.appendChild(mark);
	        } else {
	          el.appendChild(document.createTextNode(part));
	        }
	      });
	    };
	    const syncUrl = () => {
	      const url = new URL(window.location.href);
	      url.searchParams.delete('dl_cat');
	      url.searchParams.delete('dl_q');
	      if (activeCat) {
	        url.searchParams.set('dl_cat', activeCat);
	      }
	      if (search && search.value.trim()) {
	        url.searchParams.set('dl_q', search.value.trim());
	      }
	      window.history.replaceState(null, '', url);
	    };
	    const apply = () => {
	      const query = (search?.value || '').trim().toLowerCase();
	      const hitsCurrent = contentQuery === query;
	      let shown = 0;
	      rows.forEach(row => {
	        const inCat = !activeCat || (row.getAttribute('data-cats') || '').split(' ').includes(activeCat);
	        const inTitle = !query || (row.getAttribute('data-title') || '').includes(query);
	        const snippet = query && hitsCurrent ? contentHits.get(row.getAttribute('data-doc-id')) : undefined;
	        const visible = inCat && (inTitle || undefined !== snippet);
	        setSnippet(row, snippet, query);
	        row.hidden = !visible;
	        if (visible) {
	          shown += 1;
	          row.classList.toggle('is-alt', 0 === shown % 2);
	        } else {
	          row.classList.remove('is-alt');
	        }
	      });
	      if (empty) {
	        empty.hidden = shown > 0;
	      }
	      if (clear) {
	        clear.hidden = !activeCat && !query;
	      }
	      syncUrl();
	    };
	    const selectCat = slug => {
	      activeCat = activeCat === slug ? '' : slug;

	      // Live query — rebalancing moves buttons between the row and
	      // the menu, so the init-time arrays may be stale.
	      section.querySelectorAll('[data-cat]').forEach(button => {
	        setPressed(button, button.getAttribute('data-cat') === activeCat);
	      });
	      if (toggle) {
	        const inMenu = menuItems.some(item => item.getAttribute('data-cat') === activeCat);
	        toggle.classList.toggle('active', inMenu);
	      }
	      apply();
	    };
	    clear?.addEventListener('click', () => {
	      if (search) {
	        search.value = '';
	        clearTimeout(timer);
	        fetchContent('');
	      }
	      if (activeCat) {
	        selectCat(activeCat);
	      } else {
	        apply();
	      }
	      (search || clear).focus();
	    });
	    pills.forEach(pill => {
	      pill.addEventListener('click', () => {
	        selectCat(pill.getAttribute('data-cat') || '');
	      });
	    });
	    menuItems.forEach(item => {
	      item.addEventListener('click', () => {
	        selectCat(item.getAttribute('data-cat') || '');
	        closeMenu();
	      });
	    });

	    // Pills moved into the menu by rebalancing keep their own listener
	    // (selectCat) but not the menu's auto-close — delegate that.
	    if (menu) {
	      menu.addEventListener('click', event => {
	        if (event.target.closest('[data-cat]')) {
	          closeMenu();
	        }
	      });
	    }
	    if (toggle && menu) {
	      toggle.addEventListener('click', event => {
	        event.stopPropagation();
	        const open = menu.hidden;
	        menu.hidden = !open;
	        toggle.setAttribute('aria-expanded', String(open));
	        fitMenu();
	      });
	      window.addEventListener('resize', fitMenu);
	      document.addEventListener('click', event => {
	        if (more && !more.contains(event.target)) {
	          closeMenu();
	        }
	      });
	      document.addEventListener('keydown', event => {
	        if ('Escape' === event.key) {
	          closeMenu();
	        }
	      });
	    }

	    // Width-based pill overflow: fit as many pills as the row holds, the
	    // rest go in the More menu (prepended in order). Moved nodes keep
	    // their listeners; classes swap so each location's styling applies.
	    // The server-rendered split is only the no-JS fallback.
	    const filters = section.querySelector('.hub-document-library__filters');
	    const rebalancePills = () => {
	      if (!filters || !more || !menu) {
	        return;
	      }
	      Array.from(menu.children).forEach(item => {
	        item.classList.remove('hub-document-library__menu-item');
	        item.classList.add('hub-document-library__pill');
	        filters.insertBefore(item, more);
	      });

	      // Keep More in flow while measuring so its own width counts.
	      more.hidden = false;
	      for (;;) {
	        const visible = Array.from(filters.querySelectorAll(':scope > .hub-document-library__pill[data-cat]'));
	        if (!visible.length) {
	          break;
	        }
	        const row = filters.getBoundingClientRect();
	        const box = more.getBoundingClientRect();
	        const fits = box.top <= row.top + 1 && box.right <= row.right + 1;
	        if (fits) {
	          break;
	        }
	        const last = visible[visible.length - 1];
	        last.classList.remove('hub-document-library__pill');
	        last.classList.add('hub-document-library__menu-item');
	        menu.prepend(last);
	      }
	      more.hidden = !menu.children.length;
	    };
	    rebalancePills();
	    if (document.fonts && document.fonts.ready) {
	      document.fonts.ready.then(() => rebalancePills());
	    }
	    let rebalanceTimer = null;
	    window.addEventListener('resize', () => {
	      clearTimeout(rebalanceTimer);
	      rebalanceTimer = setTimeout(() => rebalancePills(), 150);
	    });

	    // Ask the server which documents contain the words in their file text.
	    const fetchContent = query => {
	      pending?.abort();
	      if (!endpoint || query.length < 3) {
	        contentHits = new Map();
	        contentQuery = query;
	        apply();
	        return;
	      }
	      pending = new AbortController();
	      section.setAttribute('aria-busy', 'true');
	      fetch(endpoint + '?q=' + encodeURIComponent(query), {
	        signal: pending.signal
	      }).then(response => response.ok ? response.json() : null).then(data => {
	        if (!data) {
	          return;
	        }
	        contentHits = new Map(Object.entries(data.hits || {}));
	        contentQuery = query;
	        section.removeAttribute('aria-busy');
	        apply();
	      }).catch(error => {
	        if ('AbortError' !== error.name) {
	          section.removeAttribute('aria-busy');
	        }
	      });
	    };
	    if (search) {
	      search.addEventListener('input', () => {
	        apply();
	        clearTimeout(timer);
	        timer = setTimeout(() => fetchContent(search.value.trim().toLowerCase()), 250);
	      });
	    }

	    // Linked filtered view.
	    const params = new URLSearchParams(window.location.search);
	    const startCat = params.get('dl_cat') || '';
	    const startQuery = (params.get('dl_q') || '').trim();
	    if (startCat && section.querySelector(`[data-cat="${CSS.escape(startCat)}"]`)) {
	      selectCat(startCat);
	    }
	    if (search && startQuery) {
	      search.value = startQuery;
	      apply();
	      fetchContent(startQuery.toLowerCase());
	    }
	  });
	}

	/**
	 * Announcements (Investis RNS tool) enhancement. The tool renders
	 * everything client-side and re-renders on every filter/page change, so
	 * this runs once at init plus on every DOM change inside the container —
	 * every step is guarded to be a no-op on repeat runs:
	 *
	 * - moves each row's <cid-news-categories> into a real Category column
	 *   (with matching header), leaving rows without one an empty cell so
	 *   columns stay aligned. The "Form type" sr-only span moves with it
	 *   untouched.
	 * - appends a visible "Download" label to the icon-only PDF links.
	 * - builds the "Search results / N documents found" heading and the
	 *   "Page X of Y (Z results)" footer from the tool's own count text,
	 *   hiding the tool's duplicated native counts once parsed.
	 */
	function initAnnouncements() {
	  document.querySelectorAll('.hub-announcements').forEach(section => {
	    const root = section.querySelector('.invd-container');
	    if (!root) {
	      return;
	    }
	    const enhance = () => {
	      enhanceAnnouncements(section);
	    };
	    enhance();
	    new MutationObserver(enhance).observe(root, {
	      childList: true,
	      subtree: true
	    });
	  });
	}
	function enhanceAnnouncements(section) {
	  const table = section.querySelector('table.invd-table');
	  if (!table) {
	    return;
	  }
	  const headRow = table.querySelector('thead tr');
	  if (headRow && !headRow.querySelector('.hub-ann-cat-th')) {
	    const th = document.createElement('th');
	    th.scope = 'col';
	    th.className = 'hub-ann-cat-th';
	    th.textContent = 'Category';
	    const downloadTh = headRow.querySelector('.invd-download-th');
	    headRow.insertBefore(th, downloadTh);
	    const downloadHead = headRow.querySelector('.invd-download-th');
	    if (downloadHead && 'Download' === (downloadHead.textContent || '').trim()) {
	      downloadHead.textContent = 'PDF';
	    }
	    const dateTh = headRow.querySelector('.invd-date-time-th');
	    if (dateTh && 'Date and time' === (dateTh.textContent || '').trim()) {
	      dateTh.textContent = 'Date';
	    }
	  }

	  // Every step below is self-guarding (not flag-once): the tool hydrates
	  // rows progressively, so links and categories can arrive after this has
	  // already run over the row. Re-runs converge instead of duplicating.
	  table.querySelectorAll('tbody tr').forEach(row => {
	    let catTd = row.querySelector('.hub-ann-cat-td');
	    if (!catTd) {
	      catTd = document.createElement('td');
	      catTd.className = 'hub-ann-cat-td';
	      row.insertBefore(catTd, row.querySelector('.invd-download-td'));
	    }
	    // The tool nests the category inside <cid-news-categories> in the
	    // title cell (stacked under the title). Move the whole component
	    // rather than its children — it owns that subtree and re-renders it.
	    const categories = row.querySelector('cid-news-categories');
	    if (categories && categories.parentElement !== catTd) {
	      catTd.appendChild(categories);
	    }

	    // The tool has shipped this control as both <a class="pdf"> and
	    // <button class="pdf"> — match either.
	    const link = row.querySelector('.invd-download-td .pdf');
	    if (link) {
	      // Swap the tool's large document glyph for the theme's small
	      // download arrow — one less specificity fight to win.
	      const icon = link.querySelector('.icon');
	      if (icon && !icon.querySelector('svg.hub-ann-dl-icon')) {
	        icon.innerHTML = '<svg class="hub-ann-dl-icon" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 1v8m0 0 3-3M7 9 4 6M2 11v1.5A.5.5 0 0 0 2.5 13h9a.5.5 0 0 0 .5-.5V11"/></svg>';
	      }
	      if (!link.querySelector('.hub-ann-dl-text')) {
	        const label = document.createElement('span');
	        label.className = 'hub-ann-dl-text';
	        label.textContent = 'Download';
	        link.appendChild(label);
	      }
	    }
	  });

	  // Tag pagination controls with our own classes (styling no longer
	  // depends on the tool's selectors). classList is idempotent, so this
	  // is observer-safe.
	  const pager = section.querySelector('cid-pagination');
	  if (pager) {
	    pager.querySelectorAll('a, button').forEach(el => {
	      el.classList.add('hub-ann-page');
	    });

	    // The tool's "next" control is a bare » glyph — spell it out. Its
	    // aria-label already says what it does; this is purely visual.
	    const next = pager.querySelector('.pagination__item--next span');
	    if (next && '»' === (next.textContent || '').trim()) {
	      next.textContent = 'Next';
	    }
	  }
	  const countSource = section.querySelector('.news-result-count .msg-alignment');
	  if (!countSource) {
	    return;
	  }
	  const match = (countSource.textContent || '').match(/Displaying\s+(\d+)\s*-\s*(\d+)\s+of\s+([\d,]+)/i);
	  if (!match) {
	    return;
	  }
	  const start = parseInt(match[1], 10);
	  const end = parseInt(match[2], 10);
	  const total = parseInt(match[3].replace(/,/g, ''), 10);
	  if (!start || !end || !total) {
	    return;
	  }
	  const pageSize = end - start + 1;
	  const page = Math.floor((start - 1) / pageSize) + 1;
	  const totalPages = Math.ceil(total / pageSize);
	  const totalText = total.toLocaleString('en-GB');
	  let head = section.querySelector('.hub-ann-head');
	  if (!head) {
	    head = document.createElement('div');
	    head.className = 'hub-ann-head';
	    const heading = document.createElement('h2');
	    heading.className = 'text-body-l-medium';
	    heading.textContent = 'Search results';
	    const count = document.createElement('p');
	    count.className = 'hub-ann-count';
	    head.appendChild(heading);
	    head.appendChild(count);
	    const tableWrap = table.closest('.table-layout') || table;
	    tableWrap.parentNode.insertBefore(head, tableWrap);
	  }
	  // Compare-before-write throughout here: assigning textContent mutates
	  // the DOM even when the string is identical, which would re-trigger
	  // this same observer forever and hang the page.
	  const countEl = head.querySelector('.hub-ann-count');
	  const countText = `${totalText} documents found`;
	  if (countEl.textContent !== countText) {
	    countEl.textContent = countText;
	  }
	  let foot = section.querySelector('.hub-ann-foot');
	  if (!foot) {
	    foot = document.createElement('div');
	    foot.className = 'hub-ann-foot';
	    const tableWrap = table.closest('.table-layout') || table;
	    tableWrap.parentNode.insertBefore(foot, tableWrap.nextSibling);
	  }
	  const footText = `Page ${page} of ${totalPages} (${totalText} results)`;
	  if (foot.textContent !== footText) {
	    foot.textContent = footText;
	  }
	  const pagerMarked = section.querySelector('cid-pagination');
	  if (pagerMarked) {
	    pagerMarked.querySelectorAll('a, button').forEach(el => {
	      const label = (el.textContent || '').trim();
	      el.classList.toggle('is-current', label === String(page));
	    });
	  }
	  section.classList.add('hub-ann-counts-replaced');
	}

	/**
	 * Investis dividend tools (HUB Dividends / HUB Dividend Calculator) print
	 * dates as US month/day/year ("09/18/2026") whatever the data-lang. The site
	 * standard is DD Mon YYYY (18 Sep 2026), so every such date in the tools'
	 * output is rewritten in place. The tools render client-side and re-render
	 * when the range or calculator inputs change, so this watches for changes
	 * rather than running once. Only whole-text-node matches are touched, and
	 * never anything inside an input.
	 */
	const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	const usDate = /\b(\d{2})\/(\d{2})\/(\d{4})\b/g;
	function convert(text) {
	  return text.replace(usDate, (match, month, day, year) => {
	    const m = Number(month);
	    return m >= 1 && m <= 12 ? `${day} ${months[m - 1]} ${year}` : match;
	  });
	}
	function rewrite(root) {
	  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
	  let node = walker.nextNode();
	  while (node) {
	    if (usDate.test(node.nodeValue) && !node.parentElement?.closest('input, textarea, script, style')) {
	      node.nodeValue = convert(node.nodeValue);
	    }
	    usDate.lastIndex = 0;
	    node = walker.nextNode();
	  }
	}

	// The calculator's date pickers (Duet) also show and parse US month/day/year.
	// Duet exposes a dateAdapter for exactly this: DD/MM/YYYY out, and DD/MM/YYYY
	// (or . or - separated) in. Set once per picker after it has hydrated; the
	// value is then nudged so the input redraws in the new format. The picker's
	// own value stays ISO (YYYY-MM-DD), so the calculator itself is unaffected.
	const pad = n => String(n).padStart(2, '0');
	const dateAdapter = {
	  parse(value = '', createDate) {
	    const match = String(value).trim().match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})$/);
	    return match ? createDate(match[3], match[2], match[1]) : undefined;
	  },
	  format(date) {
	    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
	  }
	};
	function fixPickers(root) {
	  root.querySelectorAll('duet-date-picker.hydrated:not([data-hub-dmy])').forEach(picker => {
	    picker.setAttribute('data-hub-dmy', '');
	    picker.dateAdapter = dateAdapter;
	    const value = picker.value;
	    if (value) {
	      picker.value = '';
	      window.setTimeout(() => {
	        picker.value = value;
	      }, 50);
	    }
	  });
	}
	function initInvestisDates() {
	  document.querySelectorAll('.gsct-dvc-overview, .gsct-dvc-calc').forEach(root => {
	    let queued = false;
	    const run = () => {
	      queued = false;
	      rewrite(root);
	      fixPickers(root);
	    };
	    new MutationObserver(() => {
	      if (!queued) {
	        queued = true;
	        window.requestAnimationFrame(run);
	      }
	    }).observe(root, {
	      childList: true,
	      subtree: true,
	      characterData: true
	    });
	    rewrite(root);
	    fixPickers(root);
	  });
	}

	/**
	 * Dividend history (HUB Dividends): searchable table with progressive
	 * disclosure ten rows at a time, plus CSV export. Scoped per section so
	 * multiple blocks never interfere. Table striping is re-applied to visible
	 * rows on every pass (.is-alt), so hiding rows can't break the alternation.
	 */
	function initDividendHistory() {
	  document.querySelectorAll('.hub-dividends').forEach(section => {
	    initHistory(section);
	  });
	}
	function initHistory(section) {
	  const rows = Array.from(section.querySelectorAll('[data-div-row]'));
	  if (!rows.length) {
	    return;
	  }
	  const search = section.querySelector('[data-div-search]');
	  const more = section.querySelector('[data-div-more]');
	  const count = section.querySelector('[data-div-count]');
	  const csv = section.querySelector('[data-div-csv]');
	  const table = section.querySelector('[data-div-export]');
	  let shown = 10;
	  const apply = () => {
	    const query = (search?.value || '').trim().toLowerCase();
	    const matches = rows.filter(row => !query || (row.getAttribute('data-search') || '').includes(query));
	    let visible = 0;
	    rows.forEach(row => {
	      const show = matches.includes(row) && visible < shown;
	      if (show) {
	        visible += 1;
	        row.classList.toggle('is-alt', 0 === visible % 2);
	      } else {
	        row.classList.remove('is-alt');
	      }
	      row.hidden = !show;
	    });
	    if (count) {
	      count.textContent = `${visible} of ${matches.length}`;
	    }
	    if (more) {
	      more.hidden = visible >= matches.length;
	    }
	  };
	  rows.forEach((row, index) => {
	    if (index < 10) {
	      row.classList.toggle('is-alt', 0 === (index + 1) % 2);
	    }
	  });
	  if (search) {
	    search.addEventListener('input', () => {
	      shown = 10;
	      apply();
	    });
	  }
	  if (more) {
	    more.addEventListener('click', () => {
	      shown += 10;
	      apply();
	    });
	  }
	  if (csv && table) {
	    csv.addEventListener('click', () => {
	      let all = [];
	      try {
	        all = JSON.parse(table.getAttribute('data-div-export') || '[]');
	      } catch (err) {
	        return;
	      }
	      const lines = ['Ex-dividend date,Payment date,Dividend type,Dividend (GBp)'].concat(all.map(cells => cells.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')));
	      const blob = new Blob([lines.join('\r\n')], {
	        type: 'text/csv'
	      });
	      const link = document.createElement('a');
	      link.href = URL.createObjectURL(blob);
	      link.download = 'dividend-history.csv';
	      document.body.appendChild(link);
	      link.click();
	      URL.revokeObjectURL(link.href);
	      link.remove();
	    });
	  }
	  apply();
	}

	/**
	 * Shared refresh loop for blocks whose figures come from a REST route
	 * (Stats Banner, Share Price). The block's HTML can be served from a page
	 * cache (Kinsta) long after its figures went stale, while REST routes
	 * bypass that cache — so on load, and every minute while the tab is
	 * visible, this fetches the block's data-endpoint and hands the result to
	 * the block's own `apply`.
	 *
	 * If the route can't be reached, the server-rendered values stay only
	 * while the data behind them (data-as-of: the oldest underlying fetch,
	 * Unix seconds) is under an hour old — the same limit the server applies
	 * to its own fallback data. Past that, `blank` is called so every figure
	 * becomes a dash instead of showing something stale. The server's own
	 * clock (returned as `now`) is used for that age check once known, so a
	 * wrong visitor clock can't blank or keep figures wrongly.
	 *
	 * @param {HTMLElement} root  Block element carrying data-endpoint / data-as-of.
	 * @param {Object}      hooks `apply( stats )` paints a response; `blank()`
	 *                            dashes everything; `valid( stats )` (optional)
	 *                            rejects an unexpected response shape.
	 */
	const REFRESH_MS = 60 * 1000;
	const MAX_AGE_S = 60 * 60;
	function initLiveStats(root, {
	  apply,
	  blank,
	  valid = () => true
	}) {
	  const endpoint = root.dataset.endpoint;
	  let asOf = Number(root.dataset.asOf) || 0;
	  let clockOffsetMs = 0;
	  let inFlight = false;
	  const blankIfStale = () => {
	    const nowS = (Date.now() + clockOffsetMs) / 1000;
	    if (!asOf || nowS - asOf > MAX_AGE_S) {
	      blank();
	    }
	  };
	  const refresh = async () => {
	    if (inFlight) {
	      return;
	    }
	    inFlight = true;
	    try {
	      const response = await fetch(endpoint, {
	        cache: 'no-store',
	        headers: {
	          Accept: 'application/json'
	        }
	      });
	      if (!response.ok) {
	        throw new Error(`HTTP ${response.status}`);
	      }
	      const stats = await response.json();
	      if (!stats || !valid(stats)) {
	        throw new Error('Unexpected response');
	      }
	      clockOffsetMs = (Number(stats.now) || 0) * 1000 - Date.now();
	      asOf = Number(stats.as_of) || 0;
	      apply(stats);
	    } catch (error) {
	      blankIfStale();
	    } finally {
	      inFlight = false;
	    }
	  };
	  refresh();
	  window.setInterval(() => {
	    if (!document.hidden) {
	      refresh();
	    }
	  }, REFRESH_MS);
	  document.addEventListener('visibilitychange', () => {
	    if (!document.hidden) {
	      refresh();
	    }
	  });
	}

	/**
	 * Set the text of a root's [data-stat="name"] element, only when it
	 * actually changes (keeps the DOM, and screen readers, quiet).
	 */
	function setStat(root, name, text) {
	  const el = root.querySelector(`[data-stat="${name}"]`);
	  if (el && el.textContent !== text) {
	    el.textContent = text;
	  }
	  return el;
	}

	/**
	 * Stats Banner live figures — see live-stats.js for the refresh and
	 * one-hour-staleness rules. This file only knows the banner's own markup.
	 */
	const DASH$1 = '–';
	function setNavDate(banner, iso, label) {
	  const el = banner.querySelector('[data-stat="nav-date"]');
	  if (!el) {
	    return;
	  }
	  if (!iso) {
	    el.hidden = true;
	    el.textContent = '';
	    return;
	  }
	  const time = el.querySelector('time');
	  if (time && time.getAttribute('datetime') === iso && time.textContent === label) {
	    el.hidden = false;
	    return;
	  }
	  const node = document.createElement('time');
	  node.setAttribute('datetime', iso);
	  node.textContent = label;
	  el.textContent = 'NAV as at ';
	  el.appendChild(node);
	  el.hidden = false;
	}
	function initStatsBanner() {
	  document.querySelectorAll('.hub-stats-banner[data-endpoint]').forEach(banner => {
	    const apply = stats => {
	      setStat(banner, 'price', stats.price);
	      setStat(banner, 'nav', stats.nav);
	      setStat(banner, 'premium', stats.premium);
	      setStat(banner, 'premium-label', stats.premium_label);
	      setStat(banner, 'yield', stats.yield);
	      setNavDate(banner, stats.nav_date, stats.nav_date_label);
	    };
	    initLiveStats(banner, {
	      apply,
	      valid: stats => typeof stats.price === 'string',
	      blank: () => {
	        apply({
	          price: DASH$1,
	          nav: DASH$1,
	          premium: DASH$1,
	          premium_label: 'Premium',
	          yield: DASH$1,
	          nav_date: '',
	          nav_date_label: ''
	        });
	      }
	    });
	  });
	}

	/**
	 * Share Price block live figures — see live-stats.js for the refresh and
	 * one-hour-staleness rules. This file only knows the block's own markup.
	 */
	const DASH = '–';
	const FIELDS = ['price', 'change', 'updated', 'open', 'prev', 'day_low', 'day_high', 'volume', 'mcap', 'year_low', 'year_high'];
	function initSharePrice() {
	  document.querySelectorAll('.hub-share-price[data-endpoint]').forEach(block => {
	    const apply = stats => {
	      FIELDS.forEach(field => setStat(block, field, stats[field]));
	      const change = block.querySelector('[data-stat="change"]');
	      if (change) {
	        change.classList.toggle('is-up', 'is-up' === stats.change_class);
	        change.classList.toggle('is-down', 'is-down' === stats.change_class);
	      }
	      const status = block.querySelector('[data-stat="status"]');
	      if (status) {
	        status.hidden = !stats.status;
	        setStat(block, 'status', stats.status || '');
	      }
	    };
	    initLiveStats(block, {
	      apply,
	      valid: stats => typeof stats.price === 'string',
	      blank: () => {
	        const blanks = {
	          change_class: '',
	          status: ''
	        };
	        FIELDS.forEach(field => {
	          blanks[field] = DASH;
	        });
	        apply(blanks);
	      }
	    });
	  });
	}

	document.addEventListener('DOMContentLoaded', () => {
	  initLenis();
	  initNavToggle();
	  initNavDropdowns();
	  initDialogs();
	  initPopovers();
	  initVideoFacades();
	  initPrimaryHero();
	  initSecondaryHero();
	  initCardsSections();
	  initThreePoints();
	  initTimelines();
	  initLearningGrids();
	  initInsightsMore();
	  initPostSearch();
	  initShareButtons();
	  initRelatedInsights();
	  initHoldings();
	  initGeoCharts();
	  initReturnPerformance();
	  initDocumentLibraries();
	  initAnnouncements();
	  initInvestisDates();
	  initDividendHistory();
	  initStatsBanner();
	  initSharePrice();
	});

})();
//# sourceMappingURL=theme.js.map
