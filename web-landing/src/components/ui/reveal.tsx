"use client";

import { ReactNode, useRef } from "react";
import { motion, useInView, Variants } from "framer-motion";

interface RevealProps {
    children: ReactNode;
    className?: string;
    delay?: number;
    direction?: "up" | "down" | "left" | "right";
}

export function Reveal({
    children,
    className,
    delay = 0,
    direction = "up",
}: RevealProps) {
    const ref = useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    const getDirectionOffset = () => {
        switch (direction) {
            case "up":
                return { y: 50, x: 0 };
            case "down":
                return { y: -50, x: 0 };
            case "left":
                return { y: 0, x: 50 };
            case "right":
                return { y: 0, x: -50 };
            default:
                return { y: 50, x: 0 };
        }
    };

    const offset = getDirectionOffset();

    const variants: Variants = {
        hidden: {
            opacity: 0,
            y: offset.y,
            x: offset.x,
        },
        visible: {
            opacity: 1,
            y: 0,
            x: 0,
            transition: {
                duration: 0.6,
                delay,
                ease: [0.25, 0.1, 0.25, 1],
            },
        },
    };

    return (
        <motion.div
            ref={ref}
            variants={variants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className={className}
        >
            {children}
        </motion.div>
    );
}
