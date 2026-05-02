import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  ArrowRight,
  Leaf,
  Zap,
  MapPin,
  Clock,
  Users,
  TrendingUp,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLandingLogic } from "@/services/landing.service";
import FloatingBackground from "@/components/landing/FloatingBackground";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

function StatTicker({
  value,
  label,
}: {
  value: string | number;
  label: string;
}) {
  return (
    <motion.div variants={fadeUp} className="text-center">
      <div className="text-4xl md:text-5xl font-bold text-foreground">
        {value}
      </div>
      <div className="mt-1 text-sm text-foreground/60 uppercase tracking-widest font-medium">
        {label}
      </div>
    </motion.div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  desc,
  delay,
}: {
  icon: any;
  title: string;
  desc: string;
  delay: number;
}) {
  return (
    <motion.div
      variants={fadeUp}
      custom={delay}
      className="bg-card border border-card-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <h3 className="font-semibold text-foreground text-lg mb-2">{title}</h3>
      <p className="text-foreground/60 text-sm leading-relaxed">{desc}</p>
    </motion.div>
  );
}

function StepCard({
  number,
  title,
  desc,
  delay,
}: {
  number: string;
  title: string;
  desc: string;
  delay: number;
}) {
  return (
    <motion.div variants={fadeUp} custom={delay} className="flex gap-5">
      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
        {number}
      </div>
      <div>
        <h3 className="font-semibold text-foreground mb-1">{title}</h3>
        <p className="text-foreground/60 text-sm leading-relaxed">{desc}</p>
      </div>
    </motion.div>
  );
}

function RoleCard({
  role,
  description,
  color,
  delay,
}: {
  role: string;
  description: string;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      variants={fadeUp}
      custom={delay}
      className="bg-card border border-card-border rounded-2xl p-5 shadow-sm"
    >
      <div
        className={`inline-block px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider mb-3 ${color}`}
      >
        {role}
      </div>
      <p className="text-foreground/70 text-sm leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
}

export default function Landing() {
  const { data: stats, isLoading } = useLandingLogic();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-card-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center">
              <Leaf className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xl font-bold tracking-tight">RePlate</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button
                variant="ghost"
                size="sm"
                className="text-foreground/70 hover:text-foreground"
              >
                Log in
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl"
              >
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden pt-20 pb-28 px-6">
        <FloatingBackground />
        <motion.div
          className="max-w-4xl mx-auto text-center relative"
          initial="hidden"
          animate="show"
          variants={stagger}
        >
          <motion.div
            variants={fadeUp}
            custom={0}
            className="inline-flex items-center gap-2 bg-card border border-card-border rounded-full px-4 py-2 text-sm font-medium text-foreground/70 mb-8 shadow-sm"
          >
            <Zap className="w-4 h-4 text-primary" />
            Real-time food redistribution, powered by smart matching
          </motion.div>

          <div className="mb-5 text-4xl md:text-6xl font-black tracking-[0.22em] select-none pointer-events-none">
            <span className="text-foreground">Re</span>
            <span className="text-primary">Plate</span>
          </div>

          <motion.h1
            variants={fadeUp}
            custom={2}
            className="text-5xl md:text-7xl font-bold tracking-tight text-foreground leading-[1.1] mb-6"
          >
            Rescue food.
            <br />
            <span className="text-primary">Feed communities.</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            custom={3}
            className="text-lg md:text-xl text-foreground/60 leading-relaxed mb-10 max-w-2xl mx-auto"
          >
            RePlate connects surplus food from restaurants and events to nearby
            NGOs and shelters — automatically, before it expires.
          </motion.p>

          <motion.div
            variants={fadeUp}
            custom={4}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href="/login">
              <Button
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-8 h-12 text-base font-semibold shadow-md"
              >
                Start redistributing
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="lg"
                variant="outline"
                className="rounded-xl px-8 h-12 text-base font-medium border-card-border"
              >
                I'm an NGO
                <ChevronRight className="ml-1 w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Live Stats */}
      {stats && (
        <section className="py-16 px-6 bg-card border-y border-card-border">
          <motion.div
            className="max-w-4xl mx-auto"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >
            <motion.p
              variants={fadeUp}
              className="text-center text-sm uppercase tracking-widest font-semibold text-foreground/50 mb-10"
            >
              Live platform data
            </motion.p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <StatTicker
                value={stats.totalMealsDelivered}
                label="Meals delivered"
              />
              <StatTicker
                value={`${stats.totalFoodSavedKg ?? 0} kg`}
                label="Food saved"
              />
              <StatTicker
                value={stats.todayDonations ?? 0}
                label="Donations today"
              />
              <StatTicker value={stats.activeVolunteers} label="Volunteers" />
            </div>
          </motion.div>
        </section>
      )}

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >
            <motion.p
              variants={fadeUp}
              className="text-sm uppercase tracking-widest font-semibold text-primary mb-3"
            >
              How it works
            </motion.p>
            <motion.h2
              variants={fadeUp}
              className="text-3xl md:text-4xl font-bold text-foreground"
            >
              Built for speed, designed for impact
            </motion.h2>
          </motion.div>

          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-5"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >
            <FeatureCard
              icon={Clock}
              title="Expiry-aware routing"
              desc="Food expiring soonest gets matched first. Every minute counts — our engine prioritizes the most urgent donations automatically."
              delay={0}
            />
            <FeatureCard
              icon={MapPin}
              title="Distance-based matching"
              desc="Haversine formula calculates nearest NGO to each donation, minimizing transit time and ensuring freshness."
              delay={1}
            />
            <FeatureCard
              icon={Zap}
              title="Smart allocation"
              desc="One food surplus can split across multiple NGOs. Dynamic reassignment handles rejections and expired listings instantly."
              delay={2}
            />
            <FeatureCard
              icon={TrendingUp}
              title="Impact tracking"
              desc="Track meals delivered, kg of food rescued, and impact totals for reporting and grants."
              delay={3}
            />
            <FeatureCard
              icon={Users}
              title="Volunteer dispatch"
              desc="Auto-assign nearby volunteers to deliveries. Status flows from pending to delivered with real-time visibility."
              delay={4}
            />
            <FeatureCard
              icon={ShieldCheck}
              title="Role-based access"
              desc="Separate dashboards for donors, NGOs, volunteers, and admins. Everyone sees exactly what they need."
              delay={5}
            />
          </motion.div>
        </div>
      </section>

      {/* How it works steps */}
      <section className="py-24 px-6 bg-secondary/30">
        <div className="max-w-5xl mx-auto">
          <motion.div
            className="grid md:grid-cols-2 gap-16 items-center"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >
            <div>
              <motion.p
                variants={fadeUp}
                className="text-sm uppercase tracking-widest font-semibold text-primary mb-3"
              >
                The flow
              </motion.p>
              <motion.h2
                variants={fadeUp}
                className="text-3xl md:text-4xl font-bold text-foreground mb-10"
              >
                From listing to delivered in minutes
              </motion.h2>
              <div className="space-y-8">
                <StepCard
                  number="1"
                  title="Donor lists surplus food"
                  desc="Add food name, quantity, expiry time and pickup location — takes under a minute."
                  delay={0}
                />
                <StepCard
                  number="2"
                  title="Engine auto-matches to NGOs"
                  desc="Our algorithm scores all open requests by urgency, proximity and expiry — creates the optimal match."
                  delay={1}
                />
                <StepCard
                  number="3"
                  title="Volunteer picks up & delivers"
                  desc="Auto-assigned volunteer follows the route. Status updates in real time. NGO is notified on arrival."
                  delay={2}
                />
                <StepCard
                  number="4"
                  title="Impact is recorded"
                  desc="Meals, kg saved, and delivery records are tallied — feeding your impact dashboard and reports."
                  delay={3}
                />
              </div>
            </div>

            <motion.div variants={fadeUp} custom={2} className="space-y-4">
              <div className="bg-card border border-card-border rounded-2xl p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-sm font-medium text-foreground/70">
                    New donation alert
                  </span>
                </div>
                <p className="font-semibold text-foreground">
                  Dal Makhani — 25 kg
                </p>
                <p className="text-sm text-foreground/60 mt-1">
                  Expiring in 1h 30min · Green Valley Kitchen
                </p>
                <div className="mt-3 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div className="h-full w-[40%] bg-primary rounded-full" />
                </div>
                <p className="text-xs text-foreground/50 mt-1">
                  Matching in progress...
                </p>
              </div>
              <div className="bg-card border border-card-border rounded-2xl p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-2 h-2 rounded-full bg-accent" />
                  <span className="text-sm font-medium text-foreground/70">
                    Match found
                  </span>
                </div>
                <p className="font-semibold text-foreground">
                  Hope NGO — 2.4 km away
                </p>
                <p className="text-sm text-foreground/60 mt-1">
                  Urgency: High · 20 kg allocated
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-md font-semibold">
                    Volunteer assigned
                  </span>
                  <span className="text-xs text-foreground/50">ETA 18 min</span>
                </div>
              </div>
              <div className="bg-card border border-card-border rounded-2xl p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                  <span className="text-sm font-medium text-foreground/70">
                    Delivery complete
                  </span>
                </div>
                <p className="font-semibold text-foreground">
                  200 meals served tonight
                </p>
                <p className="text-sm text-foreground/60 mt-1">
                  20 kg rescued · impact logged
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Roles */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            className="text-center mb-14"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >
            <motion.p
              variants={fadeUp}
              className="text-sm uppercase tracking-widest font-semibold text-primary mb-3"
            >
              Who uses RePlate
            </motion.p>
            <motion.h2
              variants={fadeUp}
              className="text-3xl md:text-4xl font-bold text-foreground"
            >
              One platform, four roles
            </motion.h2>
          </motion.div>

          <motion.div
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
          >
            <RoleCard
              role="Donor"
              description="Restaurants, caterers, and households list surplus food with one tap. Zero paperwork, real impact."
              color="bg-primary/10 text-primary"
              delay={0}
            />
            <RoleCard
              role="NGO"
              description="Food banks and shelters post requests with urgency levels. Get matched automatically."
              color="bg-accent/20 text-accent-foreground"
              delay={1}
            />
            <RoleCard
              role="Volunteer"
              description="Delivery agents get auto-assigned pickups nearby. Track everything from their phone."
              color="bg-secondary text-secondary-foreground"
              delay={2}
            />
            <RoleCard
              role="Admin"
              description="Run the matching engine, view all activity, manage users, and track platform-wide impact."
              color="bg-foreground/10 text-foreground"
              delay={3}
            />
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-primary">
        <motion.div
          className="max-w-3xl mx-auto text-center"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
        >
          <motion.h2
            variants={fadeUp}
            className="text-3xl md:text-5xl font-bold text-primary-foreground mb-5"
          >
            Good food deserves a second chance.
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={1}
            className="text-primary-foreground/75 text-lg mb-10"
          >
            Join the network. Reduce waste. Feed people.
          </motion.p>
          <motion.div
            variants={fadeUp}
            custom={2}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href="/login">
              <Button
                size="lg"
                className="bg-background text-foreground hover:bg-background/90 rounded-xl px-10 h-12 text-base font-semibold shadow-lg"
              >
                Join as a Donor
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="lg"
                variant="outline"
                className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 rounded-xl px-10 h-12 text-base font-medium"
              >
                Register your NGO
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 border-t border-card-border">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
              <Leaf className="w-4 h-4 text-primary" />
            </div>
            <span className="font-bold text-foreground">RePlate</span>
          </div>
          <p className="text-sm text-foreground/50">
            Reducing food waste. Feeding communities. Every day.
          </p>
          <Link href="/login">
            <Button
              size="sm"
              variant="outline"
              className="rounded-xl border-card-border text-foreground/70"
            >
              Sign in
            </Button>
          </Link>
        </div>
      </footer>
    </div>
  );
}
