(function () {
    var STORAGE_KEY = 'kk_font_scale';
    var SCALES = [0.8, 0.875, 0.95, 1, 1.075, 1.15, 1.25];
    var DEFAULT_IDX = 3;
    var BASE_PX = 16;

    function getIdx() {
        var v = parseInt(localStorage.getItem(STORAGE_KEY), 10);
        return (v >= 0 && v < SCALES.length) ? v : DEFAULT_IDX;
    }

    function applyScale(i) {
        document.documentElement.style.fontSize = (BASE_PX * SCALES[i]) + 'px';
        localStorage.setItem(STORAGE_KEY, i);
    }

    function showToast(i) {
        var el = document.getElementById('kk-font-toast');
        if (!el) {
            el = document.createElement('div');
            el.id = 'kk-font-toast';
            el.style.cssText =
                'position:fixed;bottom:1.5rem;right:1.5rem;' +
                'background:rgba(26,24,20,0.85);color:#f0ede6;' +
                'font-family:inherit;font-size:14px;line-height:1;' +
                'padding:0.5rem 0.875rem;border-radius:8px;' +
                'opacity:0;transition:opacity 0.2s ease;' +
                'pointer-events:none;z-index:9999;';
            document.body.appendChild(el);
        }
        el.textContent = 'Font size ' + Math.round(SCALES[i] * 100) + '%';
        el.style.opacity = '1';
        clearTimeout(el._t);
        el._t = setTimeout(function () { el.style.opacity = '0'; }, 1800);
    }

    // Apply saved scale immediately before page renders
    applyScale(getIdx());

    document.addEventListener('keydown', function (e) {
        // Skip when typing in form fields
        var tag = e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target.contentEditable === 'true') return;
        // Skip when modifier keys are held
        if (e.ctrlKey || e.altKey || e.metaKey) return;

        var i = getIdx();
        if (e.key === '+' || e.key === '=') {
            if (i < SCALES.length - 1) { applyScale(i + 1); showToast(i + 1); }
        } else if (e.key === '-') {
            if (i > 0) { applyScale(i - 1); showToast(i - 1); }
        }
    });
})();
