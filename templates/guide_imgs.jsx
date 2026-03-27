/**
 * guide_imgs.jsx
 * Renders the image browser: tag filter, view toggle, grid, carousel, lightbox.
 * Fetches data from ../api.php — same calls as the original guide_imgs.html.
 */

const { useState, useEffect, useCallback } = React;

/* ── Helpers ─────────────────────────────────────────────────────────── */
function parseImage(row) {
    const filename = row.image_file || row.image_url.split('/').pop();
    const parts    = filename.replace(/\.[^.]+$/, '').split('_');
    return {
        id:    row.id,
        url:   '../static/images/' + filename,
        desc:  parts[0] || '',
        floor: parts[1] || '',
        diff:  parts[2] || '',
    };
}

/* ── Skeleton loader ─────────────────────────────────────────────────── */
function Skeletons() {
    return (
        <div className="skeleton-grid">
            {Array.from({ length: 8 }).map((_, i) => (
                <div className="skeleton-card" key={i} />
            ))}
        </div>
    );
}

/* ── Image grid ──────────────────────────────────────────────────────── */
function ImageGrid({ images, onSelect }) {
    if (images.length === 0) {
        return <div className="state-msg">No images found for this filter.</div>;
    }
    return (
        <div className="image-grid">
            {images.map((img, i) => (
                <div className="image-card" key={img.id} onClick={() => onSelect(i)}>
                    <img src={img.url} alt={img.desc} loading="lazy" />
                    <div className="image-card-overlay">
                        <div className="image-card-desc">{img.desc}</div>
                        <div className="image-card-tags">
                            {img.floor && <span className="img-tag img-tag-floor">Floor {img.floor}</span>}
                            {img.diff  && <span className="img-tag img-tag-diff">{img.diff}</span>}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

/* ── Carousel ────────────────────────────────────────────────────────── */
function Carousel({ images }) {
    const [idx, setIdx] = useState(0);

    // Keyboard navigation
    useEffect(() => {
        function onKey(e) {
            if (e.key === 'ArrowLeft')  setIdx(i => (i - 1 + images.length) % images.length);
            if (e.key === 'ArrowRight') setIdx(i => (i + 1) % images.length);
        }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [images.length]);

    if (images.length === 0) return <div className="state-msg">No images to show.</div>;

    const img = images[idx];
    return (
        <div className="carousel-wrap">
            <div className="carousel-stage">
                <img key={img.url} src={img.url} alt={img.desc} />
                <button className="carousel-arrow prev" onClick={() => setIdx(i => (i - 1 + images.length) % images.length)}>‹</button>
                <button className="carousel-arrow next" onClick={() => setIdx(i => (i + 1) % images.length)}>›</button>
            </div>
            <div className="carousel-meta">
                <div className="carousel-desc">{img.desc}</div>
                <div className="carousel-tags-row">
                    {img.floor && <span className="img-tag img-tag-floor">Floor {img.floor}</span>}
                    {img.diff  && <span className="img-tag img-tag-diff">{img.diff}</span>}
                </div>
                <div className="carousel-counter">{idx + 1} / {images.length}</div>
            </div>
        </div>
    );
}

/* ── Lightbox ────────────────────────────────────────────────────────── */
function Lightbox({ image, onClose }) {
    useEffect(() => {
        function onKey(e) { if (e.key === 'Escape') onClose(); }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    return (
        <div className="lightbox-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            <button className="lightbox-close" onClick={onClose}>✕</button>
            <img className="lightbox-img" src={image.url} alt={image.desc} />
        </div>
    );
}

/* ── Main guide app ──────────────────────────────────────────────────── */
function GuideApp() {
    const [images,    setImages]    = useState([]);
    const [tags,      setTags]      = useState([]);
    const [activeTag, setActiveTag] = useState('');
    const [view,      setView]      = useState('grid');   // 'grid' | 'carousel'
    const [loading,   setLoading]   = useState(true);
    const [lightbox,  setLightbox]  = useState(null);    // image object | null

    // Read ?tag= from URL on load
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.has('tag')) setActiveTag(params.get('tag'));
    }, []);

    // Load filter tags
    useEffect(() => {
        fetch('../api.php?action=guide_tags')
            .then(r => r.json())
            .then(data => Array.isArray(data) && setTags(data))
            .catch(() => {});
    }, []);

    // Load images when tag changes
    useEffect(() => {
        setLoading(true);
        const url = '../api.php?action=guide_images' + (activeTag ? `&tag=${encodeURIComponent(activeTag)}` : '');
        fetch(url)
            .then(r => r.json())
            .then(data => {
                if (Array.isArray(data)) setImages(data.map(parseImage));
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [activeTag]);

    function handleTagChange(tag) {
        setActiveTag(tag);
        const url = tag ? `guide_imgs.html?tag=${encodeURIComponent(tag)}` : 'guide_imgs.html';
        window.history.pushState({}, '', url);
    }

    return (
        <>
            {/* Filter + view toggle bar */}
            <div className="filter-bar">
                <span className="filter-label">Filter by:</span>
                <select
                    className="filter-select"
                    value={activeTag}
                    onChange={e => handleTagChange(e.target.value)}
                >
                    <option value="">All images</option>
                    {tags.map(t => (
                        <option key={t.name} value={t.name}>{t.name}</option>
                    ))}
                </select>

                <div className="view-toggle">
                    <button
                        className={`view-btn ${view === 'grid' ? 'active' : ''}`}
                        onClick={() => setView('grid')}
                    >
                        Grid
                    </button>
                    <button
                        className={`view-btn ${view === 'carousel' ? 'active' : ''}`}
                        onClick={() => setView('carousel')}
                    >
                        Carousel
                    </button>
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <Skeletons />
            ) : view === 'grid' ? (
                <ImageGrid images={images} onSelect={i => setLightbox(images[i])} />
            ) : (
                <Carousel images={images} />
            )}

            {/* Lightbox (grid view only) */}
            {lightbox && <Lightbox image={lightbox} onClose={() => setLightbox(null)} />}
        </>
    );
}

ReactDOM.createRoot(document.getElementById('guide-app')).render(<GuideApp />);
