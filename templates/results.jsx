/**
 * results.jsx
 * Fetches the final score from ../api.php?action=get_results,
 * draws an animated SVG score ring, shows a contextual message,
 * and saves the score to the user account if signed in.
 */

const { useState, useEffect } = React;

/* ── Animated SVG score ring ─────────────────────────────────────────── */
function ScoreRing({ score, total }) {
    const radius      = 54;
    const stroke      = 8;
    const circ        = 2 * Math.PI * radius;
    const pct         = total > 0 ? score / total : 0;
    const [progress, setProgress] = useState(0);

    // Animate the ring filling up after mount
    useEffect(() => {
        const timer = setTimeout(() => setProgress(pct), 120);
        return () => clearTimeout(timer);
    }, [pct]);

    // Ring colour changes with score
    const ringColour = pct === 1   ? '#22c55e'
                     : pct >= 0.75 ? '#22c55e'
                     : pct >= 0.5  ? '#f59e0b'
                     :               '#ef4444';

    return (
        <div className="score-ring-wrap">
            <svg width="140" height="140" viewBox="0 0 140 140">
                {/* Track */}
                <circle
                    cx="70" cy="70" r={radius}
                    fill="none"
                    stroke="var(--border-2)"
                    strokeWidth={stroke}
                />
                {/* Fill */}
                <circle
                    cx="70" cy="70" r={radius}
                    fill="none"
                    stroke={ringColour}
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={circ * (1 - progress)}
                    transform="rotate(-90 70 70)"
                    style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                />
            </svg>
            <div className="score-ring-text">
                <span className="score-ring-num" style={{ color: ringColour }}>
                    {score}
                </span>
                <span className="score-ring-denom">/ {total}</span>
            </div>
        </div>
    );
}

/* ── Message row ─────────────────────────────────────────────────────── */
function ResultMessage({ pct }) {
    const { cls, text } =
        pct === 1    ? { cls: 'msg-excellent', text: "🏆 Perfect score! You're a Kilburn master!" }
      : pct >= 0.75  ? { cls: 'msg-great',     text: '🎉 Great job! You really know your locations!' }
      : pct >= 0.5   ? { cls: 'msg-good',      text: '👍 Not bad! Keep exploring the building.' }
      :                { cls: 'msg-try-again',  text: '💪 Keep practising — you\'ll get better!' };

    return <div className={`results-message ${cls}`}>{text}</div>;
}

/* ── Results app ─────────────────────────────────────────────────────── */
function ResultsApp() {
    const [status, setStatus] = useState('loading'); // loading | done | error
    const [score,  setScore]  = useState(0);
    const [total,  setTotal]  = useState(0);

    useEffect(() => {
        async function load() {
            try {
                const res  = await fetch('../api.php?action=get_results');
                const data = await res.json();
                const s = data.score || 0;
                const t = data.total_points || data.total || 0;
                setScore(s);
                setTotal(t);
                setStatus('done');

                // Save to user account if signed in
                try {
                    const u = JSON.parse(sessionStorage.getItem('kk_user'));
                    if (u && s > 0) {
                        await fetch('../api.php?action=add_score', {
                            method:  'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body:    JSON.stringify({
                                google_id: u.google_id,
                                email:     u.email,
                                name:      u.name,
                                score:     s,
                            }),
                        });
                    }
                } catch { /* score save is non-critical */ }
            } catch {
                setStatus('error');
            }
        }
        load();
    }, []);

    if (status === 'loading') {
        return (
            <div className="results-card">
                <div className="game-loading-spinner" />
            </div>
        );
    }

    if (status === 'error') {
        return (
            <div className="results-card">
                <div className="results-eyebrow">Results</div>
                <div className="results-title">Couldn't load score</div>
                <div className="results-actions">
                    <a className="btn-secondary-sm" href="../index.html">Home</a>
                    <a className="btn-primary-sm"   href="game.html">Try again</a>
                </div>
            </div>
        );
    }

    const pct = total > 0 ? score / total : 0;

    return (
        <div className="results-card">
            <div className="results-eyebrow">Game over</div>
            <div className="results-title">Your results</div>

            <ScoreRing score={score} total={total} />

            <ResultMessage pct={pct} />

            <div className="results-actions">
                <a className="btn-secondary-sm" href="../index.html">Home</a>
                <a className="btn-primary-sm"   href="game.html">Play again →</a>
            </div>
        </div>
    );
}

ReactDOM.createRoot(document.getElementById('results-root')).render(<ResultsApp />);
