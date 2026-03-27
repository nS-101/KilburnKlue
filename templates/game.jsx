/**
 * game.jsx
 * Handles the full quiz game loop:
 *   - Fetches questions from ../api.php (same calls as original game.html)
 *   - Progress bar, score display, image shimmer skeleton
 *   - Answer feedback (correct/incorrect colours + banner)
 *   - Animated card transitions between questions
 *   - Redirects to results.html when game ends
 */

const { useState, useEffect, useRef } = React;

/* ── Option button ───────────────────────────────────────────────────── */
function OptionBtn({ letter, text, state, onClick }) {
    const cls = [
        'option-btn',
        state === 'correct'   ? 'option-correct'   : '',
        state === 'incorrect' ? 'option-incorrect' : '',
        state === 'reveal'    ? 'option-reveal'    : '',
        state === 'disabled'  ? 'option-disabled'  : '',
    ].filter(Boolean).join(' ');

    return (
        <button className={cls} onClick={onClick} disabled={state !== 'idle'}>
            <span className="option-letter">{letter}</span>
            <span className="option-text">{text}</span>
        </button>
    );
}

/* ── Question card ───────────────────────────────────────────────────── */
function QuestionCard({ data, onAnswer, answered, correctAnswer }) {
    const { question: q, current_index, total, score } = data;
    const [imgReady,  setImgReady]  = useState(false);
    const [feedback,  setFeedback]  = useState(null);

    useEffect(() => { setImgReady(false); setFeedback(null); }, [q.id]);

    useEffect(() => {
        if (answered !== null) setFeedback({ correct: answered === correctAnswer });
    }, [answered, correctAnswer]);

    function getOptionState(letter) {
        if (answered === null)        return 'idle';
        if (letter === correctAnswer) return 'correct';
        if (letter === answered)      return 'incorrect';
        return 'disabled';
    }

    const pct = total > 0 ? (current_index / total) * 100 : 0;

    return (
        <>
            <div className="game-meta">
                <span className="game-progress-label">
                    Question <strong>{current_index + 1}</strong> of <strong>{total}</strong>
                </span>
                <span className="game-score-label">
                    Score <strong>{score}</strong>
                </span>
            </div>

            <div className="game-progress-bar">
                <div className="game-progress-fill" style={{ width: `${pct}%` }} />
            </div>

            <div className="game-card">
                <div className={`game-image-wrap ${imgReady ? 'img-ready' : ''}`}>
                    <img
                        src={`../static/images/${q.image_file}`}
                        alt="Location"
                        className={imgReady ? 'loaded' : ''}
                        onLoad={() => setImgReady(true)}
                    />
                </div>

                <div className="game-question">
                    <p className="game-question-text">{q.question}</p>
                </div>

                <div className="game-options">
                    {[
                        { letter: 'A', text: q.option_a },
                        { letter: 'B', text: q.option_b },
                        { letter: 'C', text: q.option_c },
                        { letter: 'D', text: q.option_d },
                    ].map(({ letter, text }) => (
                        <OptionBtn
                            key={letter}
                            letter={letter}
                            text={text}
                            state={getOptionState(letter)}
                            onClick={() => answered === null && onAnswer(letter)}
                        />
                    ))}
                </div>

                {feedback !== null && (
                    <div className={`game-feedback ${feedback.correct ? 'game-feedback-correct' : 'game-feedback-incorrect'}`}>
                        {feedback.correct
                            ? '✓ Correct!'
                            : `✗ The correct answer was ${correctAnswer}`}
                    </div>
                )}
            </div>
        </>
    );
}

/* ── Loading / error screens ─────────────────────────────────────────── */
function LoadingScreen() {
    return (
        <div className="game-state-screen">
            <div className="game-loading-spinner" />
            <div className="game-state-title">Loading question…</div>
        </div>
    );
}

function ErrorScreen({ message }) {
    return (
        <div className="game-state-screen">
            <div className="game-state-icon">⚠️</div>
            <div className="game-state-title">Something went wrong</div>
            <div className="game-state-sub">{message}</div>
            <a className="game-action-btn" href="../index.html">← Back to home</a>
        </div>
    );
}

/* ── Main game app ───────────────────────────────────────────────────── */
function GameApp() {
    const [status,        setStatus]        = useState('loading');
    const [questionData,  setQuestionData]  = useState(null);
    const [answered,      setAnswered]      = useState(null);
    const [correctAnswer, setCorrectAnswer] = useState(null);
    const [errorMsg,      setErrorMsg]      = useState('');
    const submitting = useRef(false);

    useEffect(() => { startGame(); }, []);

    async function startGame() {
        setStatus('loading');
        try {
            const res  = await fetch('../api.php?action=start_game');
            const data = await res.json();
            if (data.error)     { setErrorMsg(data.error); setStatus('error'); return; }
            if (data.game_over) { window.location.href = 'results.html'; return; }
            setQuestionData(data);
            setAnswered(null);
            setCorrectAnswer(null);
            setStatus('playing');
        } catch {
            setErrorMsg('Could not connect to the server.');
            setStatus('error');
        }
    }

    async function handleAnswer(letter) {
        if (submitting.current || answered !== null) return;
        submitting.current = true;
        setAnswered(letter);

        try {
            const res  = await fetch('../api.php?action=submit_answer', {
                method:  'POST',
                headers: { 'Content-Type': 'application/json' },
                body:    JSON.stringify({ answer: letter }),
            });
            const data = await res.json();

            setCorrectAnswer(data.correct_answer);
            setQuestionData(prev => ({ ...prev, score: data.score }));

            setTimeout(async () => {
                if (data.game_over) { window.location.href = 'results.html'; return; }

                setStatus('loading');
                try {
                    const nextRes  = await fetch('../api.php?action=get_question');
                    const nextData = await nextRes.json();
                    if (nextData.game_over) {
                        window.location.href = 'results.html';
                    } else {
                        setQuestionData(nextData);
                        setAnswered(null);
                        setCorrectAnswer(null);
                        setStatus('playing');
                    }
                } catch {
                    setErrorMsg('Lost connection to server.');
                    setStatus('error');
                } finally {
                    submitting.current = false;
                }
            }, 1300);
        } catch {
            setErrorMsg('Failed to submit answer.');
            setStatus('error');
            submitting.current = false;
        }
    }

    if (status === 'error')   return <ErrorScreen message={errorMsg} />;
    if (status === 'loading') return <LoadingScreen />;

    return (
        <QuestionCard
            data={questionData}
            onAnswer={handleAnswer}
            answered={answered}
            correctAnswer={correctAnswer}
        />
    );
}

ReactDOM.createRoot(document.getElementById('game-root')).render(<GameApp />);
