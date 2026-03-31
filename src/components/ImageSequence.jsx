import { useEffect, useRef, useState } from 'react';
import { useScroll, useTransform, useMotionValueEvent, motion } from 'framer-motion';
import PropTypes from 'prop-types';

const ImageSequence = ({ sequences }) => {
    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const [images, setImages] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadProgress, setLoadProgress] = useState(0);

    // Calculate total frames across all sequences
    const totalFrames = sequences.reduce((acc, seq) => acc + seq.count, 0);

    // Preload images from all sequences
    useEffect(() => {
        const loadImages = async () => {
            setIsLoading(true);
            const promises = [];
            let loadedCount = 0;

            for (const seq of sequences) {
                for (let i = 1; i <= seq.count; i++) {
                    const promise = new Promise((resolve) => {
                        const img = new Image();
                        const paddedIndex = i.toString().padStart(3, '0');
                        img.src = `/sequences/${seq.name}/ezgif-frame-${paddedIndex}.jpg`;

                        img.onload = () => {
                            loadedCount++;
                            setLoadProgress(Math.round((loadedCount / totalFrames) * 100));
                            resolve(img);
                        };

                        img.onerror = () => resolve(null);
                    });
                    promises.push(promise);
                }
            }

            const results = await Promise.all(promises);
            setImages(results.filter(img => img !== null));
            setIsLoading(false);
        };

        if (sequences.length > 0) loadImages();
    }, [sequences, totalFrames]);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    const currentIndex = useTransform(scrollYProgress, [0, 1], [0, totalFrames - 1]);

    // S1 Opacity (Hero): Frame 1 -> Frame 77
    // Frame 77 / 544 ≈ 0.1415
    const s1Opacity = useTransform(scrollYProgress, [0, 0.138, 0.1415], [1, 1, 0]);
    const s1Y = useTransform(scrollYProgress, [0, 0.1415], [0, -50]);

    // S1 End / S2 Start (Engine Specs): Frame 77 -> Frame 136
    // Frame 77 / 544 ≈ 0.1415
    // Frame 136 / 544 = 0.25
    const s2Opacity = useTransform(scrollYProgress, [0.1415, 0.145, 0.25, 0.26], [0, 1, 1, 0]);
    const s2Y = useTransform(scrollYProgress, [0.14, 0.26], [50, -50]);

    // S2 Part B (Rear Wheel & Braking): Frame 77 -> Frame 136 of S2
    // S1 ends at 136. S2 starts. 136 + 77 = 213. 136 + 136 = 272.
    // 213 / 544 = 0.391. 272 / 544 = 0.5.
    const s3Opacity = useTransform(scrollYProgress, [0.39, 0.41, 0.49, 0.50], [0, 1, 1, 0]);
    const s3Y = useTransform(scrollYProgress, [0.39, 0.50], [50, -50]);

    // S4 (Raw Power & Pure Performance): Frame 78 of S4 -> End
    // S4 Starts 409. Target 408 + 78 = 486. End 544.
    // 486 / 544 = 0.893.
    const s4Opacity = useTransform(scrollYProgress, [0.89, 0.895, 0.99, 1], [0, 1, 1, 1]);
    const s4Y = useTransform(scrollYProgress, [0.89, 1], [50, 0]);

    // --- FILLER TEXT ANIMATIONS (To fill blank gaps) ---

    // Gap 1: S2 Start (Frame 137 -> 212). Scroll: 0.26 -> 0.38
    const s2FillerOpacity = useTransform(scrollYProgress, [0.26, 0.28, 0.36, 0.38], [0, 1, 1, 0]);
    const s2FillerScale = useTransform(scrollYProgress, [0.26, 0.38], [0.8, 1.2]);

    // Gap 2: S3 Start (Frame 273 -> 366). Scroll: 0.51 -> 0.66
    const s3FillerOpacity = useTransform(scrollYProgress, [0.51, 0.54, 0.63, 0.66], [0, 1, 1, 0]);
    const s3FillerX = useTransform(scrollYProgress, [0.51, 0.66], [-100, 100]);

    // Gap 3: S4 Start (Frame 409 -> 485). Scroll: 0.76 -> 0.88
    const s4FillerOpacity = useTransform(scrollYProgress, [0.76, 0.79, 0.86, 0.88], [0, 1, 1, 0]);
    const s4FillerY = useTransform(scrollYProgress, [0.76, 0.88], [100, -100]);

    // --- ZOOM PARALLAX ---
    // 0-0.35: 1x (S1)
    // 0.45: 1.15x (S2 Rear Wheel)
    // 0.55: 1x (Transition)
    // 0.71: 1.15x (S3 Front Wheel)
    // 0.80: 1x (Transition)
    // 0.90-1.0: 1.3x (S4 Raw Power)
    const canvasScale = useTransform(scrollYProgress,
        [0, 0.35, 0.45, 0.55, 0.65, 0.71, 0.8, 0.9, 1],
        [1, 1, 1.15, 1, 1, 1.15, 1, 1.25, 1.3]
    );


    const drawFrame = (index) => {
        const canvas = canvasRef.current;
        if (!canvas || images.length === 0) return;

        const ctx = canvas.getContext('2d');
        let imageIndex = Math.round(index);
        if (imageIndex < 0) imageIndex = 0;
        if (imageIndex >= images.length) imageIndex = images.length - 1;

        const img = images[imageIndex];
        if (!img) return;

        const cw = canvas.width;
        const ch = canvas.height;
        const iw = img.width;
        const ih = img.height;
        let scale = Math.max(cw / iw, ch / ih);
        let x = (cw - iw * scale) / 2;
        let y = (ch - ih * scale) / 2;

        ctx.clearRect(0, 0, cw, ch);
        ctx.drawImage(img, x, y, iw * scale, ih * scale);
    };

    useEffect(() => {
        const handleResize = () => {
            if (canvasRef.current) {
                canvasRef.current.width = window.innerWidth;
                canvasRef.current.height = window.innerHeight;
            }
        };
        window.addEventListener('resize', handleResize);
        handleResize();
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useMotionValueEvent(currentIndex, "change", (latest) => {
        requestAnimationFrame(() => drawFrame(latest));
    });

    useEffect(() => {
        if (!isLoading && images.length > 0) drawFrame(0);
    }, [isLoading, images]);

    return (
        <div ref={containerRef} style={{ height: `${totalFrames * 20}px`, position: 'relative' }}>
            <div style={{ position: 'sticky', top: 0, height: '100vh', width: '100%', overflow: 'hidden' }}>
                <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />

                {isLoading && (
                    <div style={{
                        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                        color: 'white', zIndex: 20, fontFamily: 'sans-serif', textAlign: 'center'
                    }}>
                        <p>Loading Story...</p>
                        <p style={{ opacity: 0.7 }}>{loadProgress}%</p>
                    </div>
                )}

                {/* SEQUENCE 1 OVERLAY (Main Title) */}
                <motion.div
                    style={{
                        opacity: s1Opacity,
                        y: s1Y,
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
                                <h1 style={{ margin: 0, fontSize: '4rem', color: '#ff6600', fontFamily: 'Impact, sans-serif', letterSpacing: '2px', textTransform: 'uppercase' }}>KTM 390 DUKE</h1>
                                <h2 style={{ margin: 0, fontSize: '2rem', color: 'white', fontWeight: '300', textTransform: 'uppercase', letterSpacing: '1px' }}>The Corner Rocket</h2>
                            </div>

                            <h3 style={{
                                margin: 0,
                                fontSize: '2.5rem',
                                color: '#ff6600',
                                fontWeight: '800',
                                fontStyle: 'italic',
                                fontFamily: 'sans-serif',
                                letterSpacing: '-1px'
                            }}>
                                READY TO RACE &gt;&gt;
                            </h3>
                        </div>

                        {/* Right Content */}
                    </div>

                    <div style={{ textAlign: 'center', marginTop: 'auto' }}>
                        <p style={{ color: 'white', fontSize: '1.2rem', fontWeight: '300', letterSpacing: '1px' }}>Designed for Agility. Built for Thrills.</p>
                    </div>
                </motion.div>


                {/* SEQUENCE 1 END OVERLAY (Engine Specs) */}
                <motion.div
                    style={{
                        opacity: s2Opacity,
                        y: s2Y,
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                        pointerEvents: 'none', zIndex: 10, display: 'flex', flexDirection: 'column',
                        justifyContent: 'center', alignItems: 'flex-end', padding: '4rem', boxSizing: 'border-box'
                    }}
                >
                    <div style={{ textAlign: 'right', maxWidth: '600px' }}>
                        <h1 style={{ fontSize: '3.5rem', fontFamily: 'Impact, sans-serif', color: 'white', textTransform: 'uppercase', marginBottom: '1rem' }}>
                            KTM 390 DUKE
                        </h1>

                        <div style={{ fontFamily: 'monospace', fontSize: '1.1rem', lineHeight: '2', color: '#ff6600' }}>
                            <div><strong style={{ color: '#ff6600' }}>ENGINE TYPE:</strong> <span style={{ color: 'white' }}>Single-cylinder, 4-stroke</span></div>
                            <div><strong style={{ color: '#ff6600' }}>DISPLACEMENT:</strong> <span style={{ color: 'white' }}>373.2 cc</span></div>
                            <div><strong style={{ color: '#ff6600' }}>POWER:</strong> <span style={{ color: 'white' }}>approx. 44 hp (32 kW)</span></div>
                            <div><strong style={{ color: '#ff6600' }}>TORQUE:</strong> <span style={{ color: 'white' }}>approx. 37 Nm</span></div>
                            <div><strong style={{ color: '#ff6600' }}>TRANSMISSION:</strong> <span style={{ color: 'white' }}>Liquid Cooled</span></div>
                            <div><strong style={{ color: '#ff6600' }}>FUEL SYSTEM:</strong> <span style={{ color: 'white' }}>Electronic Fuel Injection</span></div>
                            <div><strong style={{ color: '#ff6600' }}>TOP SPEED:</strong> <span style={{ color: 'white' }}>approx. 170 km/h (106 mph)</span></div>
                            <div><strong style={{ color: '#ff6600' }}>WEIGHT:</strong> <span style={{ color: 'white' }}>approx. 149 kg (dry)</span></div>
                            <div><strong style={{ color: '#ff6600' }}>FUEL TANK CAPACITY:</strong> <span style={{ color: 'white' }}>13.4 liters</span></div>
                        </div>
                    </div>
                </motion.div>

                {/* SEQUENCE 3 OVERLAY (Rear Wheel & Braking) */}
                <motion.div
                    style={{
                        opacity: s3Opacity,
                        y: s3Y,
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                        pointerEvents: 'none', zIndex: 10, display: 'flex', flexDirection: 'column',
                        justifyContent: 'center', alignItems: 'flex-end', padding: '4rem', boxSizing: 'border-box'
                    }}
                >
                    <div style={{ textAlign: 'right', maxWidth: '650px' }}>
                        <h2 style={{ fontSize: '2rem', fontFamily: 'Impact, sans-serif', color: 'white', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '1px' }}>
                            KTM 390 DUKE - REAR WHEEL & BRAKING SYSTEM
                        </h2>

                        <div style={{ fontFamily: 'monospace', fontSize: '1rem', lineHeight: '1.8', color: 'white', textAlign: 'right' }}>
                            <div style={{ marginBottom: '1rem' }}>
                                <strong style={{ color: '#ff6600' }}>Rear Wheel:</strong> Lightweight alloy wheel, Black finish rim accents.
                                <br /><span style={{ opacity: 0.8 }}>Tire: High-performance radial tire for superior grip in handling.</span>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <strong style={{ color: '#ff6600' }}>Rear brake Disc:</strong> Large diameter disc (approx 230mm) for efficient heat dissipation.
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <strong style={{ color: '#ff6600' }}>Brake caliper:</strong> ByBre, single-piston, radially mounted.
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <strong style={{ color: '#ff6600' }}>ABS:</strong> Anti-lock ABS by Bosch, standard feature.
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <strong style={{ color: '#ff6600' }}>Swingarm:</strong> Die-cast aluminum, lightweight rigid, excellent stability.
                            </div>
                            <div>
                                <strong style={{ color: '#ff6600' }}>Rear Suspension:</strong> Monoshock, adjustable for preload, WP APEX technology.
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* SEQUENCE 3 PART B OVERLAY (Front Wheel & Engine) */}
                {/* Trigger: Frame 95 of S3. S3 Starts 272. Target 367. End 408. */}
                {/* 367/544 = 0.675. 408/544 = 0.75 */}
                <motion.div
                    style={{
                        opacity: useTransform(scrollYProgress, [0.67, 0.675, 0.74, 0.75], [0, 1, 1, 0]),
                        y: useTransform(scrollYProgress, [0.67, 0.75], [50, -50]),
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                        pointerEvents: 'none', zIndex: 10, display: 'flex', flexDirection: 'column',
                        justifyContent: 'center', alignItems: 'flex-end', padding: '4rem', boxSizing: 'border-box'
                    }}
                >
                    <div style={{ textAlign: 'right', maxWidth: '650px' }}>
                        <h1 style={{ fontSize: '3.5rem', fontFamily: 'Impact, sans-serif', color: '#ff6600', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                            KTM 390 DUKE
                        </h1>
                        <h2 style={{ fontSize: '1.8rem', color: 'white', fontWeight: '300', textTransform: 'uppercase', marginBottom: '1.5rem', letterSpacing: '1px' }}>
                            The Corner Rocket
                        </h2>

                        <div style={{ fontFamily: 'monospace', fontSize: '1rem', lineHeight: '1.6', color: 'white', textAlign: 'right' }}>
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                <li style={{ marginBottom: '0.8rem' }}>• <strong style={{ color: '#ff6600' }}>FRONT WHEEL:</strong> 17-inch lightweight alloy, black 20mm single disc,<br />radial four-piston caliper, ABS</li>
                                <li style={{ marginBottom: '0.8rem' }}>• <strong style={{ color: '#ff6600' }}>ENGINE:</strong> 373.2 cc Single-Cylinder</li>
                                <li style={{ marginBottom: '0.8rem' }}>• <strong style={{ color: '#ff6600' }}>POWER:</strong> 44 hp</li>
                                <li style={{ marginBottom: '0.8rem' }}>• <strong style={{ color: 'white' }}>TORQUE:</strong> 37 Nm</li>
                                <li style={{ marginBottom: '0.8rem' }}>• <strong style={{ color: '#ff6600' }}>FRAME:</strong> Steel Trellis Frame</li>
                                <li style={{ marginBottom: '0.8rem' }}>• <strong style={{ color: '#ff6600' }}>SUSPENSION:</strong> WP APEX USD Front Forks, WP<br />WP APEX Monoshock Rear</li>
                                <li style={{ marginBottom: '0.8rem' }}>• <strong style={{ color: '#ff6600' }}>WEIGHT:</strong> Approx. 167 kg (wet)</li>
                                <li style={{ marginBottom: '0.8rem' }}>• <strong style={{ color: '#ff6600' }}>FUEL TANK:</strong> 13.4 Liters</li>
                            </ul>
                        </div>
                    </div>
                </motion.div>

                {/* SEQUENCE 4 OVERLAY (Raw Power & Thrill Ride) */}
                <motion.div
                    style={{
                        opacity: s4Opacity,
                        y: s4Y,
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                        pointerEvents: 'none', zIndex: 10, display: 'flex',
                        justifyContent: 'space-between', alignItems: 'center', padding: '4rem', boxSizing: 'border-box'
                    }}
                >
                    {/* Left Side */}
                    <div style={{ textAlign: 'left', maxWidth: '45%' }}>
                        <h2 style={{
                            fontSize: '6rem', fontFamily: 'Impact, sans-serif', color: 'white',
                            textTransform: 'uppercase', lineHeight: '0.9', margin: 0, fontStyle: 'italic'
                        }}>
                            RAW<br />
                            <span style={{ color: '#ff6600' }}>POWER</span>
                        </h2>
                        <h3 style={{
                            fontSize: '3rem', fontFamily: 'Impact, sans-serif', color: 'white',
                            textTransform: 'uppercase', fontStyle: 'italic', margin: '0.5rem 0'
                        }}>
                            UNLEASHED
                        </h3>
                        <div style={{ height: '2px', width: '100%', background: 'linear-gradient(90deg, #ff6600, transparent)', margin: '1rem 0' }}></div>
                        <p style={{ fontFamily: 'sans-serif', color: 'white', fontSize: '1.5rem', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 'bold' }}>
                            ADRENALINE ON TWO WHEELS
                        </p>
                    </div>

                    {/* Right Side */}
                    <div style={{ textAlign: 'right', maxWidth: '45%' }}>
                        <h2 style={{
                            fontSize: '5rem', fontFamily: 'Impact, sans-serif', color: 'white',
                            textTransform: 'uppercase', lineHeight: '1', margin: 0, fontStyle: 'italic'
                        }}>
                            PURE<br />PERFORMANCE
                        </h2>
                        <h3 style={{
                            fontSize: '3.5rem', fontFamily: 'Impact, sans-serif', color: '#ff6600',
                            textTransform: 'uppercase', fontStyle: 'italic', margin: '0.5rem 0'
                        }}>
                            THRILL RIDE
                        </h3>
                        <div style={{ height: '2px', width: '100%', background: 'linear-gradient(-90deg, #ff6600, transparent)', margin: '1rem 0' }}></div>
                        <p style={{ fontFamily: 'sans-serif', color: 'white', fontSize: '1.5rem', letterSpacing: '2px', textTransform: 'uppercase', fontWeight: 'bold' }}>
                            HEART-POUNDING GRUNT
                        </p>
                    </div>
                </motion.div>

                {/* --- FILLER OVERLAYS --- */}

                {/* S2 Filler: Agility */}
                <motion.div
                    style={{
                        opacity: s2FillerOpacity,
                        scale: s2FillerScale,
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                        pointerEvents: 'none', zIndex: 5, display: 'flex',
                        justifyContent: 'center', alignItems: 'center'
                    }}
                >
                    <div style={{ textAlign: 'center' }}>
                        <h2 style={{ fontSize: '6rem', fontFamily: 'Impact, sans-serif', color: 'transparent', WebkitTextStroke: '2px #ff6600', textTransform: 'uppercase', margin: 0, opacity: 0.5 }}>
                            AGILITY
                        </h2>
                        <h2 style={{ fontSize: '4rem', fontFamily: 'Impact, sans-serif', color: 'white', textTransform: 'uppercase', margin: '-1rem 0 0 0' }}>
                            REDEFINED
                        </h2>
                    </div>
                </motion.div>

                {/* S3 Filler: Dominate */}
                <motion.div
                    style={{
                        opacity: s3FillerOpacity,
                        x: s3FillerX,
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                        pointerEvents: 'none', zIndex: 5, display: 'flex',
                        justifyContent: 'center', alignItems: 'center'
                    }}
                >
                    <div style={{ textAlign: 'center', transform: 'skew(-15deg)' }}>
                        <h2 style={{ fontSize: '5rem', fontFamily: 'Impact, sans-serif', color: 'white', textTransform: 'uppercase', margin: 0 }}>
                            DOMINATE
                        </h2>
                        <h2 style={{ fontSize: '5rem', fontFamily: 'Impact, sans-serif', color: '#ff6600', textTransform: 'uppercase', margin: '-1.5rem 0 0 0' }}>
                            THE TRACK
                        </h2>
                    </div>
                </motion.div>

                {/* S4 Filler: Attack */}
                <motion.div
                    style={{
                        opacity: s4FillerOpacity,
                        y: s4FillerY,
                        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                        pointerEvents: 'none', zIndex: 5, display: 'flex',
                        justifyContent: 'center', alignItems: 'center'
                    }}
                >
                    <div style={{ textAlign: 'center' }}>
                        <h2 style={{ fontSize: '4rem', fontFamily: 'Impact, sans-serif', color: 'white', textTransform: 'uppercase', margin: 0 }}>
                            READY TO
                        </h2>
                        <h2 style={{ fontSize: '7rem', fontFamily: 'Impact, sans-serif', color: '#ff6600', textTransform: 'uppercase', margin: '-2rem 0 0 0' }}>
                            ATTACK
                        </h2>
                    </div>
                </motion.div>

            </div>
        </div>
    );
};

ImageSequence.propTypes = {
    sequences: PropTypes.arrayOf(PropTypes.shape({ name: PropTypes.string, count: PropTypes.number })).isRequired,
};

export default ImageSequence;
