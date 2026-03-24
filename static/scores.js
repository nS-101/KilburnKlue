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

    function loadLeaderboard() {
        var body = document.getElementById('leaderboard-body');
        if (!body) return;

        fetch(apiBase + '?action=get_leaderboard')
            .then(function (r) { return r.json(); })
            .then(function (data) {
                var rows = (data && data.leaderboard) ? data.leaderboard : [];
                body.innerHTML = '';

                if (!rows.length) {
                    var emptyRow = document.createElement('tr');
                    var emptyCell = document.createElement('td');
                    emptyCell.colSpan = 2;
                    emptyCell.className = 'leaderboard-empty';
                    emptyCell.textContent = 'No scores yet.';
                    emptyRow.appendChild(emptyCell);
                    body.appendChild(emptyRow);
                    return;
                }

                rows.forEach(function (entry) {
                    var tr = document.createElement('tr');

                    var name = document.createElement('td');
                    name.textContent = entry.name || 'Anonymous';

                    var score = document.createElement('td');
                    score.textContent = String(entry.total_score || 0);

                    tr.appendChild(name);
                    tr.appendChild(score);
                    body.appendChild(tr);
                });
            })
            .catch(function () {
                body.innerHTML = '';
                var errRow = document.createElement('tr');
                var errCell = document.createElement('td');
                errCell.colSpan = 2;
                errCell.className = 'leaderboard-empty';
                errCell.textContent = 'Leaderboard is currently unavailable.';
                errRow.appendChild(errCell);
                body.appendChild(errRow);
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
            loadLeaderboard();
        })
        .catch(function (err) { console.error('saveGameScore:', err); });
    };

    /* Run on page load */
    loadTotalScore();
    loadLeaderboard();
})();
