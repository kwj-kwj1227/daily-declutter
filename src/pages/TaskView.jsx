import React, { useState, useEffect } from 'react';
import { useTask } from '../context/TaskContext';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, RefreshCw, Heart, Share2, Camera, X, Download } from 'lucide-react';
import * as Icons from 'lucide-react';
import Confetti from 'react-confetti';
import html2canvas from 'html2canvas';
import { QUOTES } from '../data/quotes';

const TaskView = () => {
    const { currentTask, completeTask, toggleFavorite, favorites, generateTask, categories } = useTask();
    const navigate = useNavigate();
    const [isCompleted, setIsCompleted] = useState(false);
    const [note, setNote] = useState('');
    const [savedTask, setSavedTask] = useState(null);
    const [image, setImage] = useState(null);
    const [quote, setQuote] = useState('');
    const [isSharing, setIsSharing] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [shareImageUrl, setShareImageUrl] = useState(null);

    // Use saved task when completed, otherwise current task
    const activeTask = isCompleted ? savedTask : currentTask;

    // Redirect if no task
    useEffect(() => {
        if (!activeTask && !isCompleted) {
            navigate('/');
        }
    }, [activeTask, isCompleted, navigate]);

    if (!activeTask && !isCompleted) {
        return <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>正在載入任務...</div>;
    }

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800;
                let width = img.width;
                let height = img.height;

                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                setImage(canvas.toDataURL('image/jpeg', 0.7)); // Compress
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    };

    const handleComplete = () => {
        setSavedTask({ ...currentTask, image });
        completeTask(note, null, image);
        setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
        setIsCompleted(true);
    };

    const handleReroll = () => {
        generateTask(activeTask.category === 'random' ? 'random' : activeTask.category); // Re-roll same mode
    };

    const handleShareCard = async () => {
        if (isSharing) return;
        setIsSharing(true);
        const cardElement = document.getElementById('achievement-card');
        if (!cardElement) {
            setIsSharing(false);
            return;
        }

        try {
            // Wait a bit for render
            await new Promise(resolve => setTimeout(resolve, 500));

            const canvas = await html2canvas(cardElement, {
                useCORS: true,
                scale: 2,
                backgroundColor: '#FDFBF7',
                logging: false,
                onclone: (clonedDoc) => {
                    const clonedCard = clonedDoc.getElementById('achievement-card');
                    if (clonedCard) {
                        // Make sure it's visible in the clone
                        clonedCard.style.left = '0';
                        clonedCard.style.top = '0';
                        clonedCard.style.position = 'absolute';
                        clonedCard.style.visibility = 'visible';
                        clonedCard.style.display = 'block';
                    }
                }
            });

            canvas.toBlob(async (blob) => {
                if (!blob) {
                    setIsSharing(false);
                    return;
                }

                const url = URL.createObjectURL(blob);
                setShareImageUrl(url);
                setShowShareModal(true);
                setIsSharing(false);
            }, 'image/png');
        } catch (err) {
            console.error('Share failed:', err);
            setIsSharing(false);
            alert('分享功能發生錯誤，請截圖分享');
        }
    };



    const [customTask, setCustomTask] = useState('');

    const handleCustomComplete = () => {
        if (!customTask.trim()) return;
        setSavedTask({ ...currentTask, text: customTask, image }); // Fake the saved task object for display
        completeTask(note, customTask, image); // Pass custom task text
        setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
        setIsCompleted(true);
    };

    const isFav = favorites.includes(activeTask.text);
    // Safe Icon Resolution
    const categoryKey = activeTask?.category?.toUpperCase();
    const categoryObj = categories && categories[categoryKey];
    const iconName = categoryObj ? categoryObj.icon : 'HelpCircle';
    const CategoryIcon = Icons[iconName] || Icons.Check;
    const categoryName = categoryObj?.name || '隨機';



    if (isCompleted) {
        return (
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }} className="slide-up">
                <Confetti recycle={false} numberOfPieces={500} gravity={0.15} />
                <div style={{
                    background: 'var(--color-primary)',
                    color: 'white',
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1.5rem'
                }}>
                    <Check size={40} />
                </div>
                <h2 style={{ marginBottom: '1rem' }}>太棒了！</h2>
                <p style={{ color: 'var(--color-text-light)', marginBottom: '2rem' }}>你完成了一個斷捨離任務。</p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button className="btn-primary" onClick={() => navigate('/')}>回到首頁</button>
                    <button
                        className="btn-primary"
                        onClick={handleShareCard}
                        style={{ background: 'var(--color-accent)' }}
                    >
                        <Share2 size={18} style={{ marginRight: '8px' }} /> 分享成就
                    </button>
                </div>

                {/* Modal for Share Preview */}
                {showShareModal && shareImageUrl && (
                    <div style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0,0,0,0.8)',
                        zIndex: 1000,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '2rem'
                    }}>
                        <div style={{
                            background: 'white',
                            padding: '1rem',
                            borderRadius: '16px',
                            maxWidth: '100%',
                            maxHeight: '80vh',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                            boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                            animation: 'scaleIn 0.3s ease-out'
                        }}>
                            <img
                                src={shareImageUrl}
                                alt="Achievement"
                                style={{
                                    maxWidth: '100%',
                                    maxHeight: '60vh',
                                    borderRadius: '8px',
                                    objectFit: 'contain'
                                }}
                            />

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button
                                    onClick={() => setShowShareModal(false)}
                                    style={{
                                        flex: 1,
                                        padding: '1rem',
                                        borderRadius: '12px',
                                        background: '#f0f0f0',
                                        color: '#333',
                                        border: 'none',
                                        fontSize: '1rem',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    關閉
                                </button>
                                <a
                                    href={shareImageUrl}
                                    download="declutter-daily-achievement.png"
                                    style={{
                                        flex: 1,
                                        padding: '1rem',
                                        borderRadius: '12px',
                                        background: 'var(--color-primary)',
                                        color: 'white',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        fontSize: '1rem',
                                        fontWeight: 600,
                                        textDecoration: 'none',
                                        cursor: 'pointer'
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <Download size={20} />
                                    下載圖片
                                </a>
                            </div>
                        </div>
                    </div>
                )}

                {/* Hidden Achievement Card for Generation */}
                <div
                    id="achievement-card"
                    style={{
                        position: 'fixed',
                        left: '-9999px', // Hide off-screen
                        top: 0,
                        width: '600px',
                        padding: '3rem',
                        background: 'linear-gradient(135deg, #FDFBF7 0%, #ffffff 100%)',
                        color: 'var(--color-text)',
                        fontFamily: 'Zen Maru Gothic, sans-serif',
                        textAlign: 'center',
                        // display: 'none' // Cannot be display none, must be rendered
                    }}
                >
                    <div style={{
                        background: 'white',
                        borderRadius: '24px',
                        padding: '2rem',
                        boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                        border: '4px solid var(--color-primary)'
                    }}>
                        <div style={{ color: 'var(--color-primary)', fontSize: '1.2rem', fontWeight: 700, marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                            <Icons.Sparkles size={24} /> 每日隨機斷捨離
                        </div>

                        <div style={{ marginBottom: '1.5rem', color: 'var(--color-primary)' }}>
                            <Check size={60} strokeWidth={4} />
                        </div>

                        <h2 style={{ fontSize: '2.5rem', margin: '0 0 1rem', color: 'var(--color-dark)' }}>任務完成！</h2>
                        <div style={{ fontSize: '1.2rem', color: '#888', marginBottom: '2rem' }}>
                            {new Date().toLocaleDateString()}
                        </div>

                        <div style={{ background: 'rgba(42, 157, 143, 0.08)', padding: '2rem', borderRadius: '16px', marginBottom: '2rem' }}>
                            <div style={{ fontSize: '1.2rem', color: 'var(--color-primary)', fontWeight: 600, marginBottom: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                {CategoryIcon && <CategoryIcon size={20} />}
                                {categoryName}
                            </div>
                            <div style={{ fontSize: '2.2rem', fontWeight: 700, color: '#264653', lineHeight: 1.3 }}>
                                {activeTask.text}
                            </div>
                        </div>

                        {image && (
                            <div style={{ marginBottom: '2rem', borderRadius: '16px', overflow: 'hidden', maxHeight: '400px', width: '100%', border: '2px solid #eee' }}>
                                <img src={image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Proof" />
                            </div>
                        )}

                        <div style={{ borderTop: '2px dashed #eee', paddingTop: '2rem', fontSize: '1.5rem', color: '#555', fontWeight: 500, lineHeight: '1.6', fontStyle: 'italic' }}>
                            "{quote}"
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="slide-up" style={{ padding: '1rem 0' }}>
            <button
                onClick={() => navigate(-1)}
                style={{ background: 'none', padding: 0, marginBottom: '1rem', color: 'var(--color-text-light)', display: 'flex', alignItems: 'center' }}
            >
                <ArrowLeft size={20} style={{ marginRight: '4px' }} /> 返回
            </button>

            <div className="glass-panel" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', textAlign: 'center', position: 'relative' }}>
                <div style={{
                    position: 'absolute',
                    top: '-20px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'white',
                    padding: '0.5rem 1rem',
                    borderRadius: 'var(--radius-full)',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    alignItems: 'center',
                    color: 'var(--color-primary)',
                    fontWeight: 600,
                    whiteSpace: 'nowrap'
                }}>
                    {CategoryIcon && <CategoryIcon size={16} style={{ marginRight: '6px' }} />}
                    {categoryName}
                </div>

                <h2 style={{ fontSize: '1.5rem', margin: '2rem 0', lineHeight: 1.4 }}>
                    {activeTask.text}
                </h2>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginBottom: '2rem' }}>
                    <button
                        onClick={() => toggleFavorite(activeTask.text)}
                        style={{
                            background: 'white',
                            padding: '0.5rem',
                            borderRadius: '50%',
                            boxShadow: 'var(--shadow-sm)',
                            color: isFav ? 'var(--color-danger)' : 'var(--color-text-light)'
                        }}
                    >
                        <Heart size={24} fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                    <button
                        onClick={handleShareCard}
                        style={{
                            background: 'white',
                            padding: '0.5rem',
                            borderRadius: '50%',
                            boxShadow: 'var(--shadow-sm)',
                            color: 'var(--color-text-light)'
                        }}
                    >
                        <Share2 size={24} />
                    </button>
                    <button
                        onClick={handleReroll}
                        style={{
                            background: 'white',
                            padding: '0.5rem',
                            borderRadius: '50%',
                            boxShadow: 'var(--shadow-sm)',
                            color: 'var(--color-text-light)'
                        }}
                    >
                        <RefreshCw size={24} />
                    </button>
                </div>

                {/* Photo Upload Area */}
                <div style={{ marginBottom: '1.5rem' }}>
                    {!image ? (
                        <button
                            onClick={() => document.getElementById('photo-upload').click()}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                width: '100%',
                                padding: '1rem',
                                border: '2px dashed var(--color-primary)',
                                borderRadius: 'var(--radius-md)',
                                background: 'rgba(42, 157, 143, 0.05)',
                                color: 'var(--color-primary)',
                                fontWeight: 600,
                                transition: 'all 0.2s',
                                cursor: 'pointer'
                            }}
                        >
                            <Camera size={20} />
                            拍照紀錄 (選填)
                        </button>
                    ) : (
                        <div style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                            <img src={image} alt="Upload" style={{ width: '100%', display: 'block' }} />
                            <button
                                onClick={() => setImage(null)}
                                style={{
                                    position: 'absolute',
                                    top: '8px',
                                    right: '8px',
                                    background: 'rgba(0,0,0,0.5)',
                                    color: 'white',
                                    padding: '4px',
                                    borderRadius: '50%'
                                }}
                            >
                                <X size={16} />
                            </button>
                        </div>
                    )}
                    <input
                        id="photo-upload"
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleImageChange}
                        style={{ display: 'none' }}
                    />
                </div>

                <textarea
                    placeholder="寫下你的心得（選填）..."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '1rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid #ddd',
                        marginBottom: '1.5rem',
                        resize: 'none',
                        height: '80px',
                        fontFamily: 'inherit'
                    }}
                />

                <button
                    className="btn-primary"
                    onClick={handleComplete}
                    style={{ width: '100%', fontSize: '1.1rem' }}
                >
                    完成任務
                </button>

                <div style={{ marginTop: '1.5rem', borderTop: '1px solid #eee', paddingTop: '1.5rem' }}>


                    <div style={{ textAlign: 'left' }}>
                        <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)', marginBottom: '0.5rem' }}>不符合現況，但我有新想法：</p>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <input
                                placeholder="輸入你的替代任務..."
                                value={customTask}
                                onChange={(e) => setCustomTask(e.target.value)}
                                style={{
                                    flex: 1,
                                    padding: '0.5rem',
                                    borderRadius: '4px',
                                    border: '1px solid #ddd'
                                }}
                            />
                            <button
                                onClick={handleCustomComplete}
                                style={{
                                    background: 'var(--color-secondary)',
                                    color: 'white',
                                    border: 'none',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '0.9rem'
                                }}
                                disabled={!customTask.trim()}
                            >
                                GO
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaskView;
