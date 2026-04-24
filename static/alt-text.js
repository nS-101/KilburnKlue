(function () {
    var STORAGE_KEY = 'kk_alt_text';
    var BTN_ID      = 'alt-text-toggle';
    var HTML_ATTR   = 'data-alt-text';
    var CAP_CLASS   = 'kk-alt-cap';

    function isOn() {
        return document.documentElement.getAttribute(HTML_ATTR) === 'on';
    }

    function setOn(on) {
        document.documentElement.setAttribute(HTML_ATTR, on ? 'on' : 'off');
        localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
        syncButton();
        if (on) processImages(document.body);
    }

    function syncButton() {
        var btn = document.getElementById(BTN_ID);
        if (!btn) return;
        var on = isOn();
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) btn.classList.add('alt-active');
        else    btn.classList.remove('alt-active');
    }

    function shouldSkip(img) {
        // Decorative / layout images
        if (img.classList.contains('hero-bg-img'))       return true;
        if (img.classList.contains('building-card-img')) return true;
        if (img.classList.contains('lightbox-img'))      return true;
        if (img.classList.contains('image-modal-img'))   return true;
        // React-managed cards already show description via CSS overlay
        if (img.closest('.image-card'))    return true;
        if (img.closest('.carousel-stage')) return true;
        // Already has a visible figcaption sibling
        var fig = img.closest('figure');
        if (fig && fig.querySelector('figcaption')) return true;
        return false;
    }

    function processImages(root) {
        if (!root || typeof root.querySelectorAll !== 'function') return;
        var imgs = root.querySelectorAll('img[alt]');
        imgs.forEach(function (img) {
            var alt = (img.getAttribute('alt') || '').trim();
            if (!alt) return;
            if (shouldSkip(img)) return;
            // Don't inject twice
            var sib = img.nextElementSibling;
            if (sib && sib.classList.contains(CAP_CLASS)) return;
            var cap = document.createElement('span');
            cap.className = CAP_CLASS;
            cap.textContent = alt;
            img.parentNode.insertBefore(cap, img.nextSibling);
        });
    }

    // Apply saved state to <html> before page renders (no DOM needed)
    var saved = localStorage.getItem(STORAGE_KEY);
    document.documentElement.setAttribute(HTML_ATTR, saved === 'on' ? 'on' : 'off');

    document.addEventListener('DOMContentLoaded', function () {
        // Inject toggle button into the nav
        var navRight = document.querySelector('.nav-right');
        if (navRight && !document.getElementById(BTN_ID)) {
            var btn = document.createElement('button');
            btn.id        = BTN_ID;
            btn.className = 'nav-btn';
            btn.textContent = 'Alt Text';
            btn.setAttribute('title', 'Show image descriptions');
            btn.setAttribute('aria-pressed', 'false');
            btn.addEventListener('click', function () { setOn(!isOn()); });
            var themeBtn = document.getElementById('theme-toggle');
            navRight.insertBefore(btn, themeBtn || navRight.firstChild);
        }

        if (isOn()) processImages(document.body);
        syncButton();

        // Watch for images added by React
        if (window.MutationObserver) {
            var obs = new MutationObserver(function (mutations) {
                if (!isOn()) return;
                mutations.forEach(function (m) {
                    m.addedNodes.forEach(function (node) {
                        if (node.nodeType !== 1) return;
                        processImages(node);
                    });
                });
            });
            obs.observe(document.body, { childList: true, subtree: true });
        }
    });
})();
