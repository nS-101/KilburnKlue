/**
 * game.jsx
 * Full quiz loop with both MCQ and map question support.
 */

const { useState, useEffect, useRef } = React;

function preloadImage(url) {
    return new Promise((resolve) => {
        if (!url) {
            resolve();
            return;
        }
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = url;
        if (img.decode) {
            img.decode().then(resolve).catch(() => resolve());
        }
    });
}

async function warmQuestionAssets(question) {
    if (!question) return;
    const tasks = [preloadImage(`../static/images/${question.image_file}`)];
    if (question.question_type === 'map' && question.floorplan_file) {
        tasks.push(preloadImage(`../static/images/${question.floorplan_file}`));
    }
    await Promise.all(tasks);
}

function OptionBtn({ letter, text, state, onClick }) {
    const cls = [
        'option-btn',
        state === 'correct' ? 'option-correct' : '',
        state === 'incorrect' ? 'option-incorrect' : '',
        state === 'disabled' ? 'option-disabled' : '',
    ].filter(Boolean).join(' ');

    return (
        <button className={cls} onClick={onClick} disabled={state !== 'idle'}>
            <span className="option-letter">{letter}</span>
            <span className="option-text">{text}</span>
        </button>
    );
}

function MapQuestion({ question, onSubmit, mapResult, disabled }) {
    const [guess, setGuess] = useState(null);

    useEffect(() => {
        setGuess(null);
    }, [question.id]);

    function placePin(e) {
        if (disabled || mapResult) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setGuess({ x, y });
    }

    let feedbackClass = 'map-feedback';
    if (mapResult) {
        if (mapResult.distance <= 2) feedbackClass += ' map-feedback-perfect';
        else if (mapResult.distance <= 10) feedbackClass += ' map-feedback-close';
        else feedbackClass += ' map-feedback-far';
    }

    return (
        <div className="map-question-wrap">
            <div className="map-stage" onClick={placePin}>
                <img
                    src={`../static/images/${question.floorplan_file}`}
                    alt="Floor plan"
                    className="map-floorplan"
                />

                {guess && (
                    <span
                        className="map-pin map-pin-guess"
                        style={{ left: `${guess.x}%`, top: `${guess.y}%` }}
                    />
                )}

                {mapResult && mapResult.correct_x != null && mapResult.correct_y != null && (
                    <span
                        className="map-pin map-pin-correct"
                        style={{ left: `${mapResult.correct_x}%`, top: `${mapResult.correct_y}%` }}
                    />
                )}
            </div>

            <div className="map-controls">
                <p className="map-hint">
                    {mapResult
                        ? `${mapResult.points_earned} / ${mapResult.max_score} points · ${mapResult.distance}% away`
                        : 'Click anywhere on the floor plan to place your guess.'}
                </p>
                <button
                    className="game-action-btn"
                    disabled={!guess || disabled || !!mapResult}
                    onClick={() => guess && onSubmit(guess)}
                >
                    Submit Pin
                </button>
            </div>

            {mapResult && (
                <div className={feedbackClass}>
                    {mapResult.distance <= 2
                        ? 'Perfect pinpoint!'
                        : mapResult.distance <= 10
                            ? 'Great guess, very close.'
                            : 'Good try. Check the correct location marker.'}
                </div>
            )}
        </div>
    );
}

function QuestionCard({ data, onMcqAnswer, onMapAnswer, answered, correctAnswer, mapResult, submitting, liveScore }) {
    const { question: q, current_index, total, score } = data;
    const [imgReady, setImgReady] = useState(false);

    useEffect(() => {
        setImgReady(false);
    }, [q.id]);

    function getOptionState(letter) {
        if (answered === null) return 'idle';
        if (letter === correctAnswer) return 'correct';
        if (letter === answered) return 'incorrect';
        return 'disabled';
    }

    const pct = total > 0 ? ((current_index + 1) / total) * 100 : 0;
    const isMap = q.question_type === 'map';

    const displayedScore = liveScore ?? score;

    return (
        <>
            <div className="game-meta">
                <span className="game-progress-label">
                    Question <strong>{current_index + 1}</strong> of <strong>{total}</strong>
                </span>
                <span className="game-score-label">
                    Score <strong>{displayedScore}</strong>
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

                {isMap ? (
                    <MapQuestion
                        question={q}
                        onSubmit={onMapAnswer}
                        mapResult={mapResult}
                        disabled={submitting}
                    />
                ) : (
                    <>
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
                                    onClick={() => answered === null && onMcqAnswer(letter)}
                                />
                            ))}
                        </div>

                        {answered !== null && (
                            <div className={`game-feedback ${answered === correctAnswer ? 'game-feedback-correct' : 'game-feedback-incorrect'}`}>
                                {answered === correctAnswer
                                    ? 'Correct!'
                                    : `The correct answer was ${correctAnswer}`}
                            </div>
                        )}
                    </>
                )}
            </div>
        </>
    );
}

function LoadingScreen() {
    return (
        <div className="game-state-screen">
            <div className="game-loading-spinner" />
            <div className="game-state-title">Loading question...</div>
        </div>
    );
}

function ErrorScreen({ message }) {
    return (
        <div className="game-state-screen">
            <div className="game-state-icon">⚠️</div>
            <div className="game-state-title">Something went wrong</div>
            <div className="game-state-sub">{message}</div>
            <a className="game-action-btn" href="../index.html">Back to home</a>
        </div>
    );
}

function GameApp() {
    const [status, setStatus] = useState('loading');
    const [questionData, setQuestionData] = useState(null);
    const [liveScore, setLiveScore] = useState(0);
    const [answered, setAnswered] = useState(null);
    const [correctAnswer, setCorrectAnswer] = useState(null);
    const [mapResult, setMapResult] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');
    const submitting = useRef(false);

    useEffect(() => {
        startGame();
    }, []);

    async function startGame() {
        setStatus('loading');
        try {
            const res = await fetch('../api.php?action=start_game');
            const data = await res.json();
            if (data.error) {
                setErrorMsg(data.error);
                setStatus('error');
                return;
            }
            if (data.game_over) {
                window.location.href = 'results.html';
                return;
            }
            await warmQuestionAssets(data.question);
            setQuestionData(data);
            setLiveScore(data.score || 0);
            setAnswered(null);
            setCorrectAnswer(null);
            setMapResult(null);
            setStatus('playing');
        } catch {
            setErrorMsg('Could not connect to the server.');
            setStatus('error');
        }
    }

    async function loadNextQuestionOrFinish(submitData, delayMs) {
        setTimeout(async () => {
            if (submitData.game_over) {
                window.location.href = 'results.html';
                return;
            }

            setStatus('loading');
            try {
                const nextRes = await fetch('../api.php?action=get_question');
                const nextData = await nextRes.json();
                if (nextData.game_over) {
                    window.location.href = 'results.html';
                } else {
                    await warmQuestionAssets(nextData.question);
                    setQuestionData(nextData);
                    setLiveScore(nextData.score || 0);
                    setAnswered(null);
                    setCorrectAnswer(null);
                    setMapResult(null);
                    setStatus('playing');
                }
            } catch {
                setErrorMsg('Lost connection to server.');
                setStatus('error');
            } finally {
                submitting.current = false;
            }
        }, delayMs);
    }

    async function submitAnswer(payload) {
        if (submitting.current) return;
        submitting.current = true;

        try {
            const res = await fetch('../api.php?action=submit_answer', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();

            setLiveScore(data.score || 0);
            setQuestionData(prev => prev ? ({ ...prev, score: data.score || 0 }) : prev);

            if (data.question_type === 'map') {
                setAnswered('map');
                setMapResult(data);
                await loadNextQuestionOrFinish(data, 2600);
            } else {
                setAnswered(payload.answer);
                setCorrectAnswer(data.correct_answer);
                await loadNextQuestionOrFinish(data, 1300);
            }
        } catch {
            setErrorMsg('Failed to submit answer.');
            setStatus('error');
            submitting.current = false;
        }
    }

    if (status === 'error') return <ErrorScreen message={errorMsg} />;
    if (status === 'loading') return <LoadingScreen />;

    return (
        <QuestionCard
            data={questionData}
            onMcqAnswer={(letter) => submitAnswer({ answer: letter })}
            onMapAnswer={(guess) => submitAnswer({ x: guess.x, y: guess.y })}
            answered={answered}
            correctAnswer={correctAnswer}
            mapResult={mapResult}
            submitting={submitting.current}
            liveScore={liveScore}
        />
    );
}

ReactDOM.createRoot(document.getElementById('game-root')).render(<GameApp />);
