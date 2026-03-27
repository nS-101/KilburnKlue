/**
 * nav.jsx — shared interactive island for all kilburnklues pages.
 * Handles: theme toggle, user dropdown, score badge, sign-in modal.
 *
 * Each page includes:
 *   <script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
 *   <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
 *   <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
 *   <script type="text/babel" src="nav.jsx"></script>
 *   <div id="react-modal-root"></div>
 *
 * The HTML file keeps all its own markup — this file only wires buttons
 * and renders the sign-in modal overlay when needed.
 */

const { useState, useEffect, useRef } = React;

/* ── Auth helpers ────────────────────────────────────────────────────── */
function getUser() {
    try { return JSON.parse(sessionStorage.getItem('kk_user')); } catch { return null; }
}

/* ── Apply saved theme before first paint ────────────────────────────── */
(function () {
    const saved = localStorage.getItem('kk_theme') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', saved);
})();

/* ── Google Sign-In Modal ────────────────────────────────────────────── */
function GoogleSignInModal({ onClose, onSuccess }) {
    const btnRef = useRef(null);

    useEffect(() => {
        function renderButton() {
            if (!window.google || !btnRef.current) return;
            window.google.accounts.id.initialize({
                client_id: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com',
                callback: (response) => {
                    const payload  = JSON.parse(atob(response.credential.split('.')[1]));
                    const userData = {
                        name:      payload.name,
                        email:     payload.email,
                        google_id: payload.sub,
                        picture:   payload.picture,
                    };
                    sessionStorage.setItem('kk_user', JSON.stringify(userData));
                    onSuccess(userData);
                },
            });
            window.google.accounts.id.renderButton(btnRef.current, {
                theme: 'outline', size: 'large', width: 300,
                text: 'signin_with', shape: 'rectangular',
            });
        }

        if (window.google) {
            renderButton();
        } else {
            const interval = setInterval(() => {
                if (window.google) { clearInterval(interval); renderButton(); }
            }, 100);
            return () => clearInterval(interval);
        }
    }, []);

    return (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="modal">
                <button className="modal-close" onClick={onClose}>✕</button>
                <div className="modal-logo">
                    <span style={{ width:8, height:8, borderRadius:'50%', background:'var(--accent)', display:'inline-block' }} />
                    Kilburn Klues
                </div>
                <div>
                    <div className="modal-title">Sign in</div>
                    <div className="modal-sub" style={{ marginTop:'0.4rem' }}>
                        Use your University of Manchester Google account to save your score and track progress.
                    </div>
                </div>
                <div className="modal-divider" />
                <div className="google-btn-wrap">
                    <div ref={btnRef} />
                </div>
                <p style={{ fontSize:'0.75rem', color:'var(--text-3)', textAlign:'center' }}>
                    Your account details are only used to save your score.
                </p>
            </div>
        </div>
    );
}

/* ── Nav island ──────────────────────────────────────────────────────── */
function NavIsland() {
    const [user,     setUser]     = useState(getUser);
    const [showAuth, setShowAuth] = useState(false);
    const [dropOpen, setDropOpen] = useState(false);

    /* Wire all static HTML buttons once on mount */
    useEffect(() => {
        /* Theme toggle */
        const themeBtn = document.getElementById('theme-toggle');
        if (themeBtn) {
            themeBtn.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';
            themeBtn.addEventListener('click', () => {
                const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', next);
                localStorage.setItem('kk_theme', next);
                themeBtn.textContent = next === 'dark' ? '☀️' : '🌙';
            });
        }

        /* User menu toggle */
        const menuToggle = document.getElementById('user-menu-toggle');
        if (menuToggle) menuToggle.addEventListener('click', () => setDropOpen(o => !o));

        /* Close dropdown on outside click */
        function handleOutside(e) {
            const menu = document.getElementById('user-menu');
            if (menu && !menu.contains(e.target)) setDropOpen(false);
        }
        document.addEventListener('mousedown', handleOutside);
        return () => document.removeEventListener('mousedown', handleOutside);
    }, []);

    /* Sync dropdown visibility */
    useEffect(() => {
        const dropdown = document.getElementById('user-dropdown');
        if (dropdown) dropdown.style.display = dropOpen ? 'block' : 'none';
    }, [dropOpen]);

    /* Sync auth state to HTML elements */
    useEffect(() => {
        const menuToggle = document.getElementById('user-menu-toggle');
        const authBtn    = document.getElementById('auth-btn');
        const badge      = document.getElementById('score-badge');
        const pastScoresLink = document.getElementById('past-scores-link');

        if (menuToggle) {
            menuToggle.innerHTML = `${user ? user.name : 'Account'} <span style="opacity:0.5">▾</span>`;
        }

        if (authBtn) {
            authBtn.textContent = user ? 'Sign Out' : 'Sign In';
            authBtn.onclick = user
                ? () => { sessionStorage.removeItem('kk_user'); setUser(null); setDropOpen(false); }
                : () => { setDropOpen(false); setShowAuth(true); };
        }

        if (pastScoresLink) {
            pastScoresLink.style.display = user ? '' : 'none';
        }

        if (user) {
            fetch(`../api.php?action=get_total_score&google_id=${encodeURIComponent(user.google_id)}`)
                .then(r => r.json())
                .then(d => {
                    if (badge && d.total_score > 0) {
                        badge.textContent   = `⭐ ${d.total_score} pts`;
                        badge.style.display = '';
                    }
                })
                .catch(() => {});
        } else if (badge) {
            badge.style.display = 'none';
        }
    }, [user]);

    return showAuth ? (
        <GoogleSignInModal
            onClose={() => setShowAuth(false)}
            onSuccess={u => { setUser(u); setShowAuth(false); }}
        />
    ) : null;
}

ReactDOM.createRoot(document.getElementById('react-modal-root')).render(<NavIsland />);
