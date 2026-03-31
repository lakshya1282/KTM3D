import React from 'react';
import { ReactLenis } from '@studio-freight/react-lenis';
import { Menu, Search } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import ImageSequence from './components/ImageSequence';
import './index.css';

function App() {
    const sequences = [
        { name: 's1', count: 136 },
        { name: 's2', count: 136 },
        { name: 's3', count: 136 },
        { name: 's4', count: 136 },
    ];

    const [showOpening, setShowOpening] = React.useState(true);

    // Disable scroll while opening video is playing
    React.useEffect(() => {
        if (showOpening) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
    }, [showOpening]);

    return (
        <ReactLenis root options={{ isStopped: showOpening }}>
            {/* Opening Video Overlay */}
            <AnimatePresence>
                {showOpening && (
                    <motion.div
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 1, ease: 'easeInOut' } }}
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            width: '100vw',
                            height: '100%',
                            zIndex: 9999, // Highest priority
                            backgroundColor: 'black',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center'
                        }}
                    >
                        <video
                            src="/opening.mp4"
                            autoPlay
                            muted
                            playsInline
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover'
                            }}
                            onEnded={() => setShowOpening(false)}
                        />

                        {/* SEQUENCE 1 OVERLAY (Main Title) */}
                        <div
                            style={{
                                position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                                pointerEvents: 'none', zIndex: 10, display: 'flex', flexDirection: 'column',
                                justifyContent: 'space-between', padding: '4rem', boxSizing: 'border-box'
                            }}
                        >
                            {/* Top Section */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                {/* Left Content */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <div>
                                        <motion.h1
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 1, duration: 1 }}
                                            style={{ margin: 0, fontSize: '4rem', color: '#ff6600', fontFamily: 'Impact, sans-serif', letterSpacing: '2px', textTransform: 'uppercase' }}
                                        >
                                            KTM 390 DUKE
                                        </motion.h1>
                                        <motion.h2
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 1.5, duration: 1 }}
                                            style={{ margin: 0, fontSize: '2rem', color: 'white', fontWeight: '300', textTransform: 'uppercase', letterSpacing: '1px' }}
                                        >
                                            The Corner Rocket
                                        </motion.h2>
                                    </div>

                                    <motion.h3
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 2.5, duration: 1 }}
                                        style={{
                                            margin: 0,
                                            fontSize: '2.5rem',
                                            color: '#ff6600',
                                            fontWeight: '800',
                                            fontStyle: 'italic',
                                            fontFamily: 'sans-serif',
                                            letterSpacing: '-1px'
                                        }}
                                    >
                                        READY TO RACE &gt;&gt;
                                    </motion.h3>
                                </div>

                                {/* Right Content */}
                            </div>

                            <div style={{ textAlign: 'center', marginTop: 'auto' }}>
                                <motion.p
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 3.5, duration: 1 }}
                                    style={{ color: 'white', fontSize: '1.2rem', fontWeight: '300', letterSpacing: '1px' }}
                                >
                                    Designed for Agility. Built for Thrills.
                                </motion.p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="app-container">
                <ImageSequence sequences={sequences} />
            </div>

            {/* Navigation Bar */}
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                padding: '2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                zIndex: 100,
                pointerEvents: 'none', // Allow clicks to pass through container
                boxSizing: 'border-box'
            }}>
                {/* Menu Icon (Top Left) */}
                <Menu
                    color="white"
                    size={40}
                    strokeWidth={1.5}
                    style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                />

                {/* Search Icon (Top Right) */}
                <Search
                    color="white"
                    size={32}
                    strokeWidth={2}
                    style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                />
            </div>

            <div style={{
                position: 'fixed',
                bottom: 10,
                right: 0,
                color: 'white',
                fontFamily: 'Impact, sans-serif',
                zIndex: 10000,
                pointerEvents: 'auto',
                cursor: 'pointer',
                border: '2px solid white',
                borderRight: 'none',
                padding: '10px 40px 10px 20px',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                fontSize: '1.2rem',
                backgroundColor: '#ff6600',
                backdropFilter: 'blur(5px)',
                transition: 'all 0.3s ease'
            }}
                onMouseEnter={(e) => {
                    e.target.style.backgroundColor = 'white';
                    e.target.style.color = '#ff6600';
                }}
                onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#ff6600';
                    e.target.style.color = 'white';
                }}
            >
                HAVE A QUOTATION
            </div>
        </ReactLenis>
    );
}

export default App;
