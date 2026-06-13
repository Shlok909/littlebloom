"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  useMotionValue,
  useSpring,
  type Variants,
} from "motion/react";
import {
  Heart,
  Leaf,
  Truck,
  Menu,
  X,
  ChevronDown,
  Send,
  ArrowRight,
  Sparkles,
  Clock,
  Gift,
} from "lucide-react";
import { ContainerScroll } from "@/components/ui/container-scroll-animation";
import { CardStack, type CardStackItem } from "@/components/ui/card-stack";
import { ExpandCards } from "@/components/ui/expand-cards";

/* ═══════════════════════════════════════════════════════════════
   ANIMATION HELPERS — smooth scroll reveals, stagger, parallax
   ═══════════════════════════════════════════════════════════════ */

const smoothSpring = {
  type: "spring" as const,
  stiffness: 100,
  damping: 30,
  mass: 1,
};

const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

type Direction = "up" | "down" | "left" | "right" | "scale" | "none";

function getInitial(dir: Direction): { opacity: number; x?: number; y?: number; scale?: number } {
  switch (dir) {
    case "up":    return { opacity: 0, y: 60 };
    case "down":  return { opacity: 0, y: -60 };
    case "left":  return { opacity: 0, x: 60 };
    case "right": return { opacity: 0, x: -60 };
    case "scale": return { opacity: 0, scale: 0.85 };
    case "none":  return { opacity: 0 };
  }
}

function Reveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
  duration = 0.8,
  once = true,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: Direction;
  duration?: number;
  once?: boolean;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once, margin: "-60px" });
  const initial = getInitial(direction);

  return (
    <motion.div
      ref={ref}
      initial={initial}
      animate={isInView ? { opacity: 1, x: 0, y: 0, scale: 1 } : initial}
      transition={{
        duration,
        ease: smoothEase,
        delay,
        opacity: { duration: duration * 0.8 },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* Staggered children — each child fades up sequentially */
function Stagger({
  children,
  className = "",
  stagger = 0.08,
  delay = 0,
  direction = "up" as Direction,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
  direction?: Direction;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  const container: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  };

  const item: Variants = {
    hidden: getInitial(direction),
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: { duration: 0.7, ease: smoothEase },
    },
  };

  return (
    <motion.div
      ref={ref}
      variants={container}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      className={className}
    >
      {React.Children.map(children, (child) => (
        <motion.div variants={item}>{child}</motion.div>
      ))}
    </motion.div>
  );
}

/* Word-by-word text reveal */
function RevealText({
  text,
  className = "",
  delay = 0,
  stagger = 0.04,
  as: Tag = "span",
}: {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });
  const words = text.split(" ");

  return (
    <Tag ref={ref} className={className}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.3em]">
          <motion.span
            className="inline-block"
            initial={{ y: "110%", opacity: 0 }}
            animate={isInView ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
            transition={{
              duration: 0.6,
              ease: smoothEase,
              delay: delay + i * stagger,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/* Smooth parallax wrapper — moves element at a different scroll speed */
function ParallaxBox({
  children,
  className = "",
  speed = 0.15,
}: {
  children: React.ReactNode;
  className?: string;
  speed?: number;
}) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [speed * 100, -speed * 100]);

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

/* Animated number counter */
function AnimatedCounter({
  target,
  suffix = "",
  className = "",
  duration = 2,
}: {
  target: number;
  suffix?: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });
  const motionVal = useMotionValue(0);
  const springVal = useSpring(motionVal, { stiffness: 50, damping: 20, mass: 1 });
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (isInView) motionVal.set(target);
  }, [isInView, motionVal, target]);

  useEffect(() => {
    const unsubscribe = springVal.on("change", (v) => {
      setDisplay(Math.round(v).toString());
    });
    return unsubscribe;
  }, [springVal]);

  return (
    <span ref={ref} className={className}>
      {display}{suffix}
    </span>
  );
}

/* Floating decorative petal */
const PETAL_CONFIGS = [
  { xDrift: 40, duration: 14 },
  { xDrift: -35, duration: 18 },
  { xDrift: 30, duration: 16 },
  { xDrift: -40, duration: 20 },
  { xDrift: 25, duration: 15 },
  { xDrift: -30, duration: 17 },
];

function FloatingPetal({ delay, index }: { delay: number; index: number }) {
  const config = PETAL_CONFIGS[index]!;
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{ left: `${10 + index * 15}%` }}
      initial={{ opacity: 0, y: -20, rotate: 0 }}
      animate={{
        opacity: [0, 0.5, 0],
        y: ["-5vh", "105vh"],
        rotate: [0, 360],
        x: [0, config.xDrift],
      }}
      transition={{
        duration: config.duration,
        repeat: Infinity,
        delay,
        ease: "linear",
      }}
    >
      <svg width="14" height="18" viewBox="0 0 16 20" fill="none" className="text-pink-300/40" aria-hidden="true">
        <path d="M8 0C8 0 16 6 16 12C16 16.4 12.4 20 8 20C3.6 20 0 16.4 0 12C0 6 8 0 8 0Z" fill="currentColor" />
      </svg>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   FLOWER DIVIDER — animated bloom between sections
   ═══════════════════════════════════════════════════════════════ */

function FlowerDivider() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-60px" });

  const petals = [
    { angle: 0, color: "#f9a8d4", delay: 0.2 },
    { angle: 45, color: "#f472b6", delay: 0.25 },
    { angle: 90, color: "#fbcfe8", delay: 0.3 },
    { angle: 135, color: "#fb7185", delay: 0.35 },
    { angle: 180, color: "#f9a8d4", delay: 0.4 },
    { angle: 225, color: "#f43f5e", delay: 0.45 },
    { angle: 270, color: "#fbcfe8", delay: 0.5 },
    { angle: 315, color: "#f472b6", delay: 0.55 },
  ];

  return (
    <section ref={ref} className="relative -mt-48 md:-mt-64 py-28 md:py-40 flex items-center justify-center overflow-hidden">
      {/* Background glow */}
      <motion.div
        className="absolute w-80 h-80 md:w-96 md:h-96 rounded-full bg-gradient-to-r from-pink-200/15 via-green-200/10 to-amber-200/15 blur-3xl"
        animate={isInView ? { scale: [1, 1.15, 1], rotate: [0, 3, 0] } : {}}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.6, y: 40 }}
        animate={isInView ? { opacity: 1, scale: 1, y: 0 } : {}}
        transition={{ duration: 1.2, ease: smoothEase }}
        className="relative"
      >
        {/* Flower SVG with gentle sway */}
        <motion.svg
          width="120"
          height="240"
          viewBox="0 0 120 240"
          className="overflow-visible"
          animate={isInView ? { rotate: [0, 2.5, 0, -2.5, 0] } : {}}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        >
          {/* Stem — draws from bottom up */}
          <motion.path
            d="M60 225 Q58 170 52 130 Q48 100 60 80"
            stroke="#22c55e"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={isInView ? { pathLength: 1 } : {}}
            transition={{ duration: 1.5, ease: smoothEase }}
          />

          {/* Left leaf — unfurls */}
          <motion.path
            d="M53 160 Q25 145 18 125 Q25 120 53 153"
            fill="#4ade80"
            initial={{ scale: 0, opacity: 0 }}
            animate={isInView ? { scale: 1, opacity: 1 } : {}}
            transition={{ delay: 0.8, duration: 0.6, ease: smoothEase }}
            style={{ transformOrigin: "53px 160px" }}
          />

          {/* Right leaf — unfurls */}
          <motion.path
            d="M52 125 Q80 110 88 90 Q80 85 52 118"
            fill="#22c55e"
            initial={{ scale: 0, opacity: 0 }}
            animate={isInView ? { scale: 1, opacity: 1 } : {}}
            transition={{ delay: 1.0, duration: 0.6, ease: smoothEase }}
            style={{ transformOrigin: "52px 125px" }}
          />

          {/* Petals — each rotates around center and blooms outward */}
          {petals.map((petal) => (
            <g key={petal.angle} transform={`rotate(${petal.angle} 60 80)`}>
              <motion.ellipse
                cx="60"
                cy="65"
                rx="10"
                ry="17"
                fill={petal.color}
                opacity="0.88"
                initial={{ scaleY: 0 }}
                animate={isInView ? { scaleY: 1 } : { scaleY: 0 }}
                transition={{ delay: petal.delay, duration: 0.6, ease: "backOut" }}
                style={{ transformOrigin: "60px 80px" }}
              />
            </g>
          ))}

          {/* Outer center */}
          <motion.circle
            cx="60"
            cy="80"
            r="13"
            fill="#fbbf24"
            initial={{ scale: 0 }}
            animate={isInView ? { scale: 1 } : {}}
            transition={{ delay: 0.75, duration: 0.5, ease: "backOut" }}
          />

          {/* Inner center */}
          <motion.circle
            cx="60"
            cy="80"
            r="7"
            fill="#f59e0b"
            initial={{ scale: 0 }}
            animate={isInView ? { scale: 1 } : {}}
            transition={{ delay: 0.8, duration: 0.4, ease: "backOut" }}
          />

          {/* Center dots */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i * 60 * Math.PI) / 180;
            return (
              <motion.circle
                key={i}
                cx={60 + 5 * Math.sin(a)}
                cy={80 - 5 * Math.cos(a)}
                r="1.5"
                fill="#d97706"
                initial={{ scale: 0 }}
                animate={isInView ? { scale: 1 } : {}}
                transition={{ delay: 0.85 + i * 0.03, duration: 0.3 }}
              />
            );
          })}
        </motion.svg>
      </motion.div>

      {/* Floating particles */}
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full"
          style={{
            left: `${18 + i * 16}%`,
            backgroundColor: i % 2 === 0 ? "#f9a8d4" : "#86efac",
          }}
          initial={{ opacity: 0 }}
          animate={
            isInView
              ? {
                  y: [0, -80 - i * 15],
                  opacity: [0, 0.5, 0],
                  x: [0, (i % 2 === 0 ? 1 : -1) * (10 + i * 5)],
                }
              : {}
          }
          transition={{
            duration: 3 + i * 0.4,
            repeat: Infinity,
            delay: 1.5 + i * 0.25,
            ease: "easeOut",
          }}
        />
      ))}
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════════════════════ */

/* CardStack items for the interactive shop section */
const bouquetCards: CardStackItem[] = [
  {
    id: 1,
    title: "Spring Reverie",
    description: "Pastel roses, baby's breath & eucalyptus — $48",
    tag: "Best Seller",
    imageSrc: "/images/product1.jpeg",
  },
  {
    id: 2,
    title: "Garden Whispers",
    description: "Sunflowers, dahlias & wild grasses — $62",
    tag: "Seasonal",
    imageSrc: "/images/product2.jpeg",
  },
  {
    id: 3,
    title: "Twilight Bloom",
    description: "Deep lavender, white peonies & trailing ivy — $55",
    imageSrc: "/images/product3.jpeg",
  },
  {
    id: 4,
    title: "Earth & Petal",
    description: "Ranunculus, protea & olive branches — $72",
    tag: "Premium",
    imageSrc: "/images/product4.jpeg",
  },
  {
    id: 5,
    title: "Golden Hour",
    description: "Chrysanthemums, marigolds & dried lavender — $58",
    tag: "New Arrival",
    imageSrc: "/images/product5.jpeg",
  },
];

const reviewItems = [
  {
    src: "/images/r1.jpeg",
    alt: "Happy customer with their bouquet",
    text: "The most beautiful bouquet I've ever received.",
  },
  {
    src: "/images/r2.jpeg",
    alt: "Happy customer with their arrangement",
    text: "Ordered for our anniversary — she cried happy tears.",
  },
  {
    src: "/images/r3.jpeg",
    alt: "Happy customer with their seasonal blooms",
    text: "I order every month now. Always a delight.",
  },
  {
    src: "/images/r4.jpeg",
    alt: "Customer enjoying their Little Bloom arrangement",
    text: "The presentation was stunning and the flowers lasted two weeks!",
  },
];

const steps = [
  {
    icon: Heart,
    title: "Choose Your Blooms",
    description: "Pick from our curated seasonal collections or request a custom arrangement.",
  },
  {
    icon: Sparkles,
    title: "We Handcraft It",
    description: "Each bouquet is lovingly arranged by our artisan florists using fresh, local blooms.",
  },
  {
    icon: Truck,
    title: "Delivered Fresh",
    description: "Hand-delivered to your doorstep in eco-friendly packaging, guaranteed fresh.",
  },
];

const features = [
  { icon: Leaf, title: "Locally Sourced", desc: "Blooms from farms within 50 miles" },
  { icon: Clock, title: "Same-Day Delivery", desc: "Order before 2 PM for evening delivery" },
  { icon: Heart, title: "Handcrafted", desc: "Every arrangement made by hand" },
  { icon: Gift, title: "Gift-Ready", desc: "Beautiful eco-friendly packaging included" },
];

/* ═══════════════════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════════════════ */

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  /* ── scroll-driven values ── */
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -150]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.92]);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <main className="relative overflow-x-hidden">
      {/* ── floating petals ── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <FloatingPetal key={i} delay={i * 2.5} index={i} />
        ))}
      </div>

      {/* ═══════════════════════ NAVBAR ═══════════════════════ */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: smoothEase }}
        className={`fixed top-3 left-3 right-3 md:top-4 md:left-4 md:right-4 z-50 rounded-2xl transition-all duration-500 ${
          scrolled
            ? "bg-white/80 backdrop-blur-xl shadow-lg shadow-green-900/5 border border-green-100/50"
            : "bg-white/40 backdrop-blur-md border border-white/30"
        }`}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between px-5 py-3">
          <a href="#" className="flex items-center gap-2 group">
            <motion.div whileHover={{ rotate: 15 }} transition={smoothSpring}>
              <Leaf className="w-6 h-6 text-green-600" />
            </motion.div>
              <span className="font-heading text-3xl font-bold text-warm-gray-900 tracking-wide">
                Little Bloom
              </span>
          </a>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-warm-gray-600">
            {["Shop", "Our Story", "How It Works", "Testimonials"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
                className="hover:text-green-700 transition-colors duration-300 cursor-pointer relative group/link text-base font-semibold"
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-green-500 rounded-full transition-all duration-300 group-hover/link:w-full" />
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <motion.a
              href="#shop"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              transition={smoothSpring}
              className="px-5 py-2.5 bg-green-700 hover:bg-green-800 text-white text-base font-semibold rounded-full transition-colors duration-300 hover:shadow-lg hover:shadow-green-700/25 cursor-pointer"
            >
              Order Now
            </motion.a>
          </div>

          <button
            className="md:hidden p-2 rounded-xl hover:bg-green-50 transition-colors cursor-pointer"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <motion.div
              animate={{ rotate: mobileMenuOpen ? 90 : 0 }}
              transition={{ duration: 0.3 }}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.div>
          </button>
        </div>

        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: smoothEase }}
            className="md:hidden border-t border-green-100/50 px-5 pb-4"
          >
            {["Shop", "Our Story", "How It Works", "Testimonials"].map((item, i) => (
              <motion.a
                key={item}
                href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06, duration: 0.3 }}
                className="block py-2.5 text-base font-medium text-warm-gray-600 hover:text-green-700 transition-colors cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item}
              </motion.a>
            ))}
            <motion.a
              href="#shop"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.3 }}
              className="mt-2 block w-full text-center px-5 py-2.5 bg-green-700 text-white text-base font-semibold rounded-full cursor-pointer"
              onClick={() => setMobileMenuOpen(false)}
            >
              Order Now
            </motion.a>
          </motion.div>
        )}
      </motion.nav>

      {/* ═══════════════════════ HERO ═══════════════════════ */}
      <section className="relative min-h-screen flex items-center justify-center px-5 pt-24 pb-16">
        {/* parallax organic blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <ParallaxBox speed={0.2} className="absolute -top-32 -right-32 w-[500px] h-[500px]">
            <motion.div
              className="w-full h-full bg-pink-200/30 organic-blob"
              animate={{ scale: [1, 1.05, 1], rotate: [0, 3, 0] }}
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            />
          </ParallaxBox>
          <ParallaxBox speed={-0.15} className="absolute -bottom-24 -left-24 w-[400px] h-[400px]">
            <motion.div
              className="w-full h-full bg-green-200/25 organic-blob-2"
              animate={{ scale: [1, 1.08, 1], rotate: [0, -5, 0] }}
              transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
            />
          </ParallaxBox>
          <ParallaxBox speed={0.1} className="absolute top-1/3 left-1/4 w-[300px] h-[300px]">
            <motion.div
              className="w-full h-full bg-amber-100/20 organic-blob-3"
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            />
          </ParallaxBox>
        </div>

        <motion.div
          style={{ y: heroY, opacity: heroOpacity, scale: heroScale }}
          className="relative z-10 text-center max-w-4xl mx-auto"
        >
          {/* badge */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.7, ease: smoothEase }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 border border-green-200/60 text-green-700 text-base font-medium mb-8"
          >
            <Sparkles className="w-4 h-4" />
            Freshly handcrafted for you
          </motion.div>

          {/* heading — word-by-word reveal */}
          <RevealText
            text="Flowers, Made"
            as="h1"
            delay={0.5}
            stagger={0.08}
            className="font-heading text-7xl sm:text-8xl md:text-9xl lg:text-[8rem] font-bold text-warm-gray-900 leading-[0.95] tracking-wide mb-2"
          />
          <div className="overflow-hidden mb-6">
            <motion.h1
              initial={{ y: "110%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ delay: 1.0, duration: 0.8, ease: smoothEase }}
              className="font-heading text-7xl sm:text-8xl md:text-9xl lg:text-[8rem] font-bold text-green-700 leading-[0.95] tracking-wide"
            >
              with Soul
            </motion.h1>
          </div>

          {/* subtitle — fade up with delay */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.8, ease: smoothEase }}
            className="text-xl md:text-2xl text-warm-gray-500 max-w-xl mx-auto mb-10 leading-relaxed font-medium"
          >
            Artisan-crafted bouquets using locally sourced seasonal blooms.
            Every arrangement tells a story — yours.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.7, ease: smoothEase }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <motion.a
              href="#shop"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={smoothSpring}
              className="group flex items-center gap-2 px-8 py-4 bg-green-700 hover:bg-green-800 text-white text-lg font-bold rounded-full transition-colors duration-300 hover:shadow-xl hover:shadow-green-700/25 cursor-pointer"
            >
              Explore Bouquets
              <motion.span
                className="inline-block"
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <ArrowRight className="w-4 h-4" />
              </motion.span>
            </motion.a>
            <motion.a
              href="#our-story"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              transition={smoothSpring}
              className="flex items-center gap-2 px-8 py-4 border-2 border-warm-gray-200 hover:border-green-300 text-warm-gray-700 hover:text-green-700 text-lg font-bold rounded-full transition-colors duration-300 cursor-pointer"
            >
              Our Story
            </motion.a>
          </motion.div>

          {/* scroll indicator */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.2, duration: 1 }}
            className="mt-16"
          >
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <ChevronDown className="w-5 h-5 text-warm-gray-300 mx-auto" />
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* ═══════════════════════ SCROLL ANIMATION SHOWCASE ═══════════════════════ */}
      <section id="showcase" className="pb-[400px]">
        <ContainerScroll
          titleComponent={
            <>
              <p className="text-base font-bold text-pink-500 uppercase tracking-widest mb-4">
                A Glimpse Inside
              </p>
              <h2 className="font-heading text-5xl sm:text-6xl md:text-7xl font-bold text-warm-gray-900 leading-tight tracking-wide">
                Every Bouquet Tells<br />a Story
              </h2>
              <p className="text-lg text-warm-gray-500 mt-4 max-w-md mx-auto">
                Scroll down to explore our curated collection of handcrafted floral arrangements.
              </p>
            </>
          }
        >
          <div className="relative w-full h-full">
            {/* Main showcase image — responsive: collage2 on mobile, collage on desktop */}
            <picture>
              <source media="(max-width: 767px)" srcSet="/images/collage2.jpeg" />
              <source media="(min-width: 768px)" srcSet="/images/collage.jpeg" />
              <img
                src="/images/collage.jpeg"
                alt="Beautiful handcrafted flower bouquet arrangement"
                className="mx-auto object-cover w-full h-full object-center"
                draggable={false}
              />
            </picture>
            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent rounded-2xl" />
            {/* Bottom label */}
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <div>
                <p className="text-white/80 text-sm font-medium">Featured Collection</p>
                <p className="text-white font-heading text-3xl font-bold">Spring Reverie</p>
              </div>
              <span className="bg-white/20 backdrop-blur-md text-white text-sm font-semibold px-4 py-2 rounded-full border border-white/20">
                $48
              </span>
            </div>
          </div>
        </ContainerScroll>
      </section>

      {/* ═══════════════════════ FLOWER DIVIDER ═══════════════════════ */}
      <FlowerDivider />

      {/* ═══════════════════════ ABOUT / STORY ═══════════════════════ */}
      <section id="our-story" className="relative py-24 md:py-32 px-5">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          {/* left — image with parallax */}
          <Reveal direction="left" duration={1}>
            <ParallaxBox speed={0.05}>
              <div className="relative">
                <motion.div
                  className="aspect-[4/5] rounded-3xl overflow-hidden relative"
                  whileHover={{ scale: 1.01 }}
                  transition={smoothSpring}
                >
                  <img
                    src="/images/ourstory.jpeg"
                    alt="Our story — handcrafted bouquets made with love"
                    className="absolute inset-0 w-full h-full object-cover"
                    draggable={false}
                  />
                </motion.div>

                {/* floating badge */}
                <motion.div
                  animate={{ y: [-5, 5, -5] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -top-4 -right-4 bg-white rounded-2xl px-4 py-3 shadow-lg shadow-green-900/10 border border-green-100"
                >
                  <div className="flex items-center gap-2">
                    <Leaf className="w-4 h-4 text-green-600" />
                    <span className="text-base font-semibold text-green-700">100% Local</span>
                  </div>
                </motion.div>
              </div>
            </ParallaxBox>
          </Reveal>

          {/* right — text with staggered reveals */}
          <div className="space-y-6">
            <Reveal direction="right" delay={0.1}>
              <p className="text-base font-bold text-green-600 uppercase tracking-widest">
                Our Story
              </p>
            </Reveal>

            <Reveal direction="right" delay={0.2}>
              <RevealText
                text="Born from a Garden, Made by Hand"
                as="h2"
                className="font-heading text-5xl md:text-6xl font-bold text-warm-gray-900 leading-tight tracking-wide"
              />
            </Reveal>

            <Reveal direction="right" delay={0.35}>
              <p className="text-warm-gray-500 leading-relaxed text-xl font-medium">
                Little Bloom started in a small backyard garden with a simple
                belief — flowers should feel personal, not mass-produced. Today,
                every bouquet is still arranged by hand using blooms sourced
                from local farms within 50 miles.
              </p>
            </Reveal>

            <Reveal direction="right" delay={0.45}>
              <p className="text-warm-gray-500 leading-relaxed text-lg">
                We skip the preservatives, the plastic wrap, and the
                impersonal assembly lines. Instead, we tie each stem with
                intention and wrap every bundle in recycled kraft paper, because
                beautiful flowers deserve a beautiful story.
              </p>
            </Reveal>

            {/* stats with animated counters */}
            <Reveal direction="up" delay={0.55}>
              <div className="flex items-center gap-8 pt-4">
                <div>
                  <p className="font-heading text-3xl font-bold text-green-700">
                    <AnimatedCounter target={500} suffix="+" />
                  </p>
                  <p className="text-base text-warm-gray-400 font-medium">Bouquets Delivered</p>
                </div>
                <div className="w-px h-12 bg-warm-gray-200" />
                <div>
                  <p className="font-heading text-3xl font-bold text-green-700">
                    <AnimatedCounter target={12} suffix="+" />
                  </p>
                  <p className="text-base text-warm-gray-400 font-medium">Local Farm Partners</p>
                </div>
                <div className="w-px h-12 bg-warm-gray-200" />
                <div>
                  <p className="font-heading text-3xl font-bold text-green-700">
                    <AnimatedCounter target={100} suffix="%" />
                  </p>
                  <p className="text-base text-warm-gray-400 font-medium">Eco-Friendly</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ SHOP / BOUQUETS ═══════════════════════ */}
      <section id="shop" className="relative py-24 md:py-32 px-5">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center mb-8">
            <p className="text-base font-bold text-pink-500 uppercase tracking-widest mb-4">
              Our Collections
            </p>
            <RevealText
              text="Handpicked for You"
              as="h2"
              className="font-heading text-5xl md:text-6xl font-bold text-warm-gray-900 tracking-wide"
            />
          </Reveal>

          <div className="flex justify-center">
            <CardStack
              items={bouquetCards}
              initialIndex={0}
              autoAdvance
              intervalMs={3000}
              pauseOnHover
              showDots
              cardWidth={isMobile ? 280 : 400}
              cardHeight={isMobile ? 360 : 480}
              overlap={0.55}
              spreadDeg={isMobile ? 30 : 40}
              activeScale={1.05}
              renderCard={(item, { active }) => (
                <div className="relative h-full w-full">
                  <div className="absolute inset-0">
                    {item.imageSrc ? (
                      <img
                        src={item.imageSrc}
                        alt={item.title}
                        className="h-full w-full object-cover"
                        draggable={false}
                        loading="eager"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-warm-gray-100 text-sm text-warm-gray-400">
                        No image
                      </div>
                    )}
                  </div>

                  {item.tag && (
                    <div className="absolute top-4 left-4 z-20">
                      <span className="bg-green-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                        {item.tag}
                      </span>
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                  <div className="relative z-10 flex h-full flex-col justify-end p-5">
                    <div className="truncate text-lg font-semibold text-white">
                      {item.title}
                    </div>
                    {item.description ? (
                      <div className="mt-1 line-clamp-2 text-sm text-white/80">
                        {item.description}
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
            />
          </div>
        </div>
      </section>

      {/* ═══════════════════════ HOW IT WORKS ═══════════════════════ */}
      <section id="how-it-works" className="relative py-24 md:py-32 px-5 bg-gradient-to-b from-cream to-green-50/40">
        <div className="max-w-5xl mx-auto">
          <Reveal className="text-center mb-16">
            <p className="text-base font-bold text-green-600 uppercase tracking-widest mb-4">
              Simple & Beautiful
            </p>
            <RevealText
              text="How It Works"
              as="h2"
              className="font-heading text-5xl md:text-6xl font-bold text-warm-gray-900 tracking-wide"
            />
          </Reveal>

          <div className="grid md:grid-cols-3 gap-8 md:gap-12 relative">
            {/* animated connecting line */}
            <Reveal direction="none" className="hidden md:block absolute top-20 left-[20%] right-[20%] h-px overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-green-200 via-green-400 to-green-200"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 1.2, ease: smoothEase, delay: 0.3 }}
                style={{ transformOrigin: "left" }}
              />
            </Reveal>

            {steps.map((step, i) => (
              <Reveal key={step.title} delay={0.15 + i * 0.2} direction="up">
                <div className="relative text-center">
                  <motion.div
                    whileHover={{ rotate: 8, scale: 1.12 }}
                    transition={smoothSpring}
                    className="w-16 h-16 rounded-2xl bg-white shadow-lg shadow-green-900/10 border border-green-100 flex items-center justify-center mx-auto mb-6 relative z-10"
                  >
                    <step.icon className="w-7 h-7 text-green-600" />
                  </motion.div>
                  <div className="absolute top-5 left-1/2 -translate-x-1/2 font-heading text-5xl font-bold text-green-100/80 -z-0">
                    {i + 1}
                  </div>
                  <h3 className="font-bold text-xl text-warm-gray-900 mb-3">{step.title}</h3>
                  <p className="text-warm-gray-400 leading-relaxed text-base max-w-sm mx-auto">{step.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════ TESTIMONIALS — Expand Cards ═══════════════════════ */}
      <section id="testimonials" className="relative py-24 md:py-32 px-5 overflow-hidden">
        <ParallaxBox speed={0.1} className="absolute top-0 right-0 w-96 h-96 pointer-events-none">
          <div className="w-full h-full bg-pink-100/30 organic-blob" />
        </ParallaxBox>

        <div className="max-w-6xl mx-auto relative z-10">
          <Reveal className="text-center mb-16">
            <p className="text-base font-bold text-pink-500 uppercase tracking-widest mb-4">
              Happy Hearts
            </p>
            <RevealText
              text="Loved by Many"
              as="h2"
              className="font-heading text-5xl md:text-6xl font-bold text-warm-gray-900 tracking-wide"
            />
            <p className="text-warm-gray-400 text-lg mt-4 max-w-lg mx-auto">
              Hover over each image to see what our customers are saying.
            </p>
          </Reveal>

          <Reveal direction="scale" duration={0.9}>
            <div className="flex justify-center">
              <ExpandCards items={reviewItems} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══════════════════════ CTA BANNER ═══════════════════════ */}
      <section className="relative py-24 md:py-32 px-5">
        <Reveal direction="scale" duration={0.9}>
          <div className="max-w-5xl mx-auto relative rounded-[2rem] overflow-hidden bg-gradient-to-br from-green-700 via-green-800 to-green-900 p-12 md:p-16 text-center">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <ParallaxBox speed={0.2} className="absolute -top-20 -right-20 w-64 h-64">
                <div className="w-full h-full bg-pink-400/10 organic-blob" />
              </ParallaxBox>
              <ParallaxBox speed={-0.15} className="absolute -bottom-16 -left-16 w-48 h-48">
                <div className="w-full h-full bg-green-400/10 organic-blob-2" />
              </ParallaxBox>
            </div>

            <div className="relative z-10">
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <Gift className="w-10 h-10 text-green-300 mx-auto mb-6" />
              </motion.div>

              <RevealText
                text="Make Someone's Day"
                as="h2"
                className="font-heading text-5xl md:text-6xl font-bold text-white tracking-wide mb-4"
              />

              <Reveal delay={0.2}>
                <p className="text-green-200/80 max-w-lg mx-auto mb-10 text-xl leading-relaxed font-medium">
                  Whether it&apos;s a birthday, anniversary, or just because — a
                  handmade bouquet speaks louder than words.
                </p>
              </Reveal>

              <Reveal delay={0.35} direction="up">
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="w-full sm:flex-1 px-5 py-3.5 rounded-full bg-white/10 border border-white/20 text-white placeholder-green-300/60 focus:outline-none focus:ring-2 focus:ring-pink-400/50 focus:border-transparent transition-all"
                    aria-label="Email address"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    transition={smoothSpring}
                    className="w-full sm:w-auto px-8 py-3.5 bg-pink-500 hover:bg-pink-600 text-white font-semibold rounded-full transition-colors duration-300 hover:shadow-lg hover:shadow-pink-500/25 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    Get 10% Off
                  </motion.button>
                </div>
                <p className="text-green-300/50 text-xs mt-4">
                  Join 2,000+ happy subscribers. No spam, ever.
                </p>
              </Reveal>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ═══════════════════════ WHY CHOOSE US ═══════════════════════ */}
      <section className="relative py-20 md:py-28 px-5 bg-warm-gray-50/50">
        <div className="max-w-5xl mx-auto">
          <Stagger className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8" stagger={0.1} direction="up">
            {features.map((item) => (
              <div key={item.title} className="text-center">
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={smoothSpring}
                  className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center mx-auto mb-4"
                >
                  <item.icon className="w-5 h-5 text-green-600" />
                </motion.div>
                <h4 className="font-semibold text-warm-gray-900 mb-1 text-sm">{item.title}</h4>
                <p className="text-warm-gray-400 text-xs">{item.desc}</p>
              </div>
            ))}
          </Stagger>
        </div>
      </section>

      {/* ═══════════════════════ FOOTER ═══════════════════════ */}
      <footer className="relative py-16 px-5 border-t border-warm-gray-200/50">
        <div className="max-w-6xl mx-auto">
          <Reveal direction="up">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Leaf className="w-5 h-5 text-green-600" />
                  <span className="font-heading text-xl font-bold text-warm-gray-900 tracking-wide">Little Bloom</span>
                </div>
                <p className="text-warm-gray-400 text-base leading-relaxed">
                  Artisan-crafted bouquets made with love, delivered fresh to your doorstep.
                </p>
              </div>
              {[
                { title: "Shop", items: ["All Bouquets", "Seasonal", "Weddings", "Corporate"] },
                { title: "Company", items: ["Our Story", "Sustainability", "Careers", "Blog"] },
                { title: "Support", items: ["Delivery Info", "Care Guides", "Returns", "Contact Us"] },
              ].map((col) => (
                <div key={col.title}>
                  <h5 className="font-bold text-warm-gray-900 text-base mb-4">{col.title}</h5>
                  <ul className="space-y-2.5">
                    {col.items.map((item) => (
                      <li key={item}>
                        <a href="#" className="text-base text-warm-gray-400 hover:text-green-600 transition-colors cursor-pointer">
                          {item}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="flex flex-col sm:flex-row items-center justify-between pt-8 border-t border-warm-gray-200/50 gap-4">
              <p className="text-warm-gray-300 text-sm">
                &copy; 2026 Little Bloom. All rights reserved. Made with{" "}
                <Heart className="w-3 h-3 inline text-pink-400" /> and fresh blooms.
              </p>
              <div className="flex items-center gap-4">
                <a href="#" className="w-8 h-8 rounded-full bg-warm-gray-100 flex items-center justify-center hover:bg-green-100 transition-colors cursor-pointer" aria-label="Instagram">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 text-warm-gray-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
                <a href="#" className="w-8 h-8 rounded-full bg-warm-gray-100 flex items-center justify-center hover:bg-green-100 transition-colors cursor-pointer" aria-label="Send email">
                  <Send className="w-4 h-4 text-warm-gray-400" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </footer>
    </main>
  );
}
