"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export function CustomCursor() {
    const [isVisible, setIsVisible] = useState(false);
    const [isHovering, setIsHovering] = useState(false);
    const [isClicking, setIsClicking] = useState(false);
    const [cursorText, setCursorText] = useState("");

    const cursorX = useMotionValue(-100);
    const cursorY = useMotionValue(-100);

    const springConfig = { damping: 25, stiffness: 400, mass: 0.5 };
    const cursorXSpring = useSpring(cursorX, springConfig);
    const cursorYSpring = useSpring(cursorY, springConfig);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        cursorX.set(e.clientX);
        cursorY.set(e.clientY);
        setIsVisible(true);
    }, [cursorX, cursorY]);

    const handleMouseDown = useCallback(() => setIsClicking(true), []);
    const handleMouseUp = useCallback(() => setIsClicking(false), []);
    const handleMouseLeave = useCallback(() => setIsVisible(false), []);

    useEffect(() => {
        // Only show custom cursor on desktop
        if (typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches) {
            window.addEventListener("mousemove", handleMouseMove);
            window.addEventListener("mousedown", handleMouseDown);
            window.addEventListener("mouseup", handleMouseUp);
            document.body.addEventListener("mouseleave", handleMouseLeave);

            // Add hover detection for interactive elements
            const handleElementHover = () => {
                const interactiveElements = document.querySelectorAll('a, button, [role="button"], input, textarea, [data-cursor]');
                
                interactiveElements.forEach((el) => {
                    el.addEventListener("mouseenter", () => {
                        setIsHovering(true);
                        const text = el.getAttribute("data-cursor-text");
                        if (text) setCursorText(text);
                    });
                    el.addEventListener("mouseleave", () => {
                        setIsHovering(false);
                        setCursorText("");
                    });
                });
            };

            // Run after DOM is ready
            setTimeout(handleElementHover, 1000);

            return () => {
                window.removeEventListener("mousemove", handleMouseMove);
                window.removeEventListener("mousedown", handleMouseDown);
                window.removeEventListener("mouseup", handleMouseUp);
                document.body.removeEventListener("mouseleave", handleMouseLeave);
            };
        }
    }, [handleMouseMove, handleMouseDown, handleMouseUp, handleMouseLeave]);

    // Don't render on mobile/touch devices
    if (typeof window !== "undefined" && !window.matchMedia("(pointer: fine)").matches) {
        return null;
    }

    return (
        <>
            {/* Hide default cursor */}
            <style jsx global>{`
                @media (pointer: fine) {
                    * {
                        cursor: none !important;
                    }
                }
            `}</style>

            {/* Main cursor dot */}
            <motion.div
                className="fixed top-0 left-0 pointer-events-none z-[9999] mix-blend-difference"
                style={{
                    x: cursorXSpring,
                    y: cursorYSpring,
                    translateX: "-50%",
                    translateY: "-50%",
                }}
            >
                <motion.div
                    className="relative flex items-center justify-center"
                    animate={{
                        scale: isClicking ? 0.8 : isHovering ? 2 : 1,
                        opacity: isVisible ? 1 : 0,
                    }}
                    transition={{ duration: 0.15 }}
                >
                    {/* Outer ring */}
                    <motion.div
                        className="absolute rounded-full border-2 border-white"
                        animate={{
                            width: isHovering ? 60 : 40,
                            height: isHovering ? 60 : 40,
                            opacity: isHovering ? 0.5 : 0.3,
                        }}
                        transition={{ duration: 0.2 }}
                    />
                    
                    {/* Inner dot */}
                    <motion.div
                        className="rounded-full bg-white"
                        animate={{
                            width: isHovering ? 8 : 6,
                            height: isHovering ? 8 : 6,
                        }}
                        transition={{ duration: 0.2 }}
                    />

                    {/* Cursor text */}
                    {cursorText && (
                        <motion.span
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            className="absolute top-full mt-3 text-xs font-medium text-white whitespace-nowrap"
                        >
                            {cursorText}
                        </motion.span>
                    )}
                </motion.div>
            </motion.div>

            {/* Trailing cursor */}
            <motion.div
                className="fixed top-0 left-0 w-2 h-2 rounded-full pointer-events-none z-[9998] mix-blend-difference"
                style={{
                    x: cursorX,
                    y: cursorY,
                    translateX: "-50%",
                    translateY: "-50%",
                    backgroundColor: "rgba(255,255,255,0.3)",
                }}
                animate={{
                    opacity: isVisible ? 0.5 : 0,
                    scale: isClicking ? 1.5 : 1,
                }}
            />
        </>
    );
}



