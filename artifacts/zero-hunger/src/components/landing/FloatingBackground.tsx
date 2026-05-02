import { motion } from "framer-motion";
import { MapPin, ShieldCheck, Sparkles, TrendingUp, Users } from "lucide-react";

const floatingItems = [
  {
    id: 1,
    label: "Meals matched",
    icon: Users,
    className: "left-[2%] top-[8%]",
    motion: { x: [0, 10, -4, 0], y: [0, -10, 8, 0], rotate: [0, 3, -2, 0] },
    delay: 0,
  },
  {
    id: 2,
    label: "Route nearby",
    icon: MapPin,
    className: "right-[3%] top-[10%]",
    motion: { x: [0, -8, 4, 0], y: [0, 8, -6, 0], rotate: [0, -2, 3, 0] },
    delay: 0.8,
  },
  {
    id: 3,
    label: "Impact rising",
    icon: TrendingUp,
    className: "left-[4%] bottom-[10%]",
    motion: { x: [0, 8, -3, 0], y: [0, -6, 10, 0], rotate: [0, 2, -1, 0] },
    delay: 1.4,
  },
  {
    id: 4,
    label: "Urgency alert",
    icon: ShieldCheck,
    className: "right-[5%] bottom-[10%]",
    motion: { x: [0, -6, 8, 0], y: [0, 8, -4, 0], rotate: [0, -3, 1, 0] },
    delay: 0.4,
  },
];

const floatingOrbs = [
  {
    className: "left-[0%] top-[0%] h-44 w-44 bg-primary/12",
    delay: 0,
    duration: 14,
  },
  {
    className: "right-[-2%] top-[22%] h-32 w-32 bg-secondary/25",
    delay: 2,
    duration: 17,
  },
  {
    className: "left-[48%] bottom-[4%] h-44 w-44 bg-accent/15",
    delay: 1,
    duration: 19,
  },
];

export function FloatingBackground() {
  return (
    <div
      aria-hidden
      className="absolute inset-0 overflow-hidden pointer-events-none"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,hsla(var(--primary)/0.10),transparent_34%),radial-gradient(circle_at_top_right,hsla(var(--secondary)/0.08),transparent_30%),radial-gradient(circle_at_bottom_right,hsla(var(--accent)/0.08),transparent_32%),linear-gradient(to_bottom,transparent,hsla(var(--secondary)/0.06))]" />

      {floatingOrbs.map((orb) => (
        <motion.div
          key={orb.className}
          className={`absolute rounded-full blur-3xl ${orb.className}`}
          initial={{ opacity: 0.35, scale: 0.92 }}
          animate={{
            opacity: [0.25, 0.45, 0.3],
            scale: [0.92, 1.05, 0.95],
            y: [0, -14, 8, 0],
          }}
          transition={{
            duration: orb.duration,
            delay: orb.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent" />

      {floatingItems.map((item) => {
        const Icon = item.icon;

        return (
          <motion.div
            key={item.id}
            className={`absolute ${item.className}`}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{
              opacity: [0.45, 0.8, 0.55],
              y: [0, -10, 6, 0],
              x: [0, 8, -6, 0],
              rotate: [0, 2, -2, 0],
            }}
            transition={{
              duration: 12,
              delay: item.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-background/70 px-4 py-3 shadow-lg backdrop-blur-md">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  RePlate
                </p>
                <p className="text-sm font-medium text-foreground">
                  {item.label}
                </p>
              </div>
            </div>
          </motion.div>
        );
      })}

      <motion.div
        className="absolute right-[14%] top-[44%] flex h-14 w-14 items-center justify-center rounded-full border border-border/60 bg-background/70 shadow-lg backdrop-blur-md"
        animate={{ y: [0, -12, 0], rotate: [0, 8, 0], scale: [1, 1.04, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      >
        <Sparkles className="h-6 w-6 text-primary" />
      </motion.div>
    </div>
  );
}

export default FloatingBackground;
