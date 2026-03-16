/*
 * scores.js — User score tracking (requires Google sign-in).
 *
 * Include on any page that has:
 *   <span id="total-score" class="total-score-badge"></span>
 * in the header-controls area.
 *
 * To remove this feature: delete this file, remove the <script> tags
 * that reference it, and remove the #total-score spans from HTML.
 */
(function () {
    var apiBase = window.location.pathname.indexOf('/templates/') !== -1
        ? '../api.php' : 'api.php';

    function getUser() {
        var raw = sessionStorage.getItem('kk_user');
        return raw ? JSON.parse(raw) : null;
    }

    /* Fetch and display the user's total score */
    function loadTotalScore() {
        var user = getUser();
        var el = document.getElementById('total-score');
        if (!el) return;
        if (!user || !user.google_id) { el.style.display = 'none'; return; }

        el.style.display = '';
        el.textContent = '⭐ …';

        fetch(apiBase + '?action=get_total_score&google_id=' + encodeURIComponent(user.google_id))
            .then(function (r) { return r.json(); })
            .then(function (data) {
                el.textContent = '⭐ ' + (data.total_score || 0);
            })
            .catch(function () {
                el.textContent = '⭐ –';
            });
    }

    /* Save points from a finished game, then refresh the badge */
    window.saveGameScore = function (score) {
        var user = getUser();
        if (!user || !user.google_id) return Promise.resolve();

        return fetch(apiBase + '?action=add_score', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                google_id: user.google_id,
                email: user.email || '',
                name: user.name || '',
                score: score
            })
        })
        .then(function (r) { return r.json(); })
        .then(function (data) {
            var el = document.getElementById('total-score');
            if (el) el.textContent = '⭐ ' + (data.total_score || 0);
        })
        .catch(function (err) { console.error('saveGameScore:', err); });
    };

    /* Run on page load */
    loadTotalScore();
})();
