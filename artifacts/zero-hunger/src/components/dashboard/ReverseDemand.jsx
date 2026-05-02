import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Clock3, MapPin, Users } from "lucide-react";

const defaultDemands = [
  {
    id: 1,
    mealsRequired: 120,
    deadline: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
    location: "Central Community Kitchen",
    notes: "Need ready-to-eat meals for the evening distribution.",
    fulfilledMeals: 48,
    donorsCount: 3,
  },
  {
    id: 2,
    mealsRequired: 80,
    deadline: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
    location: "Northside Shelter",
    notes: "Warm meals preferred before the 7 PM intake window.",
    fulfilledMeals: 67,
    donorsCount: 5,
  },
];

function formatCountdown(deadline, now) {
  const remaining = new Date(deadline).getTime() - now.getTime();
  if (remaining <= 0) {
    return "Expired";
  }

  const totalMinutes = Math.floor(remaining / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days}d ${hours}h left`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m left`;
  }

  return `${minutes}m left`;
}

function getStatus(demand, now) {
  if (demand.fulfilledMeals >= demand.mealsRequired) {
    return { label: "Completed", tone: "bg-accent text-accent-foreground" };
  }

  const hoursRemaining =
    (new Date(demand.deadline).getTime() - now.getTime()) / 36e5;
  if (hoursRemaining < 2) {
    return { label: "Urgent", tone: "bg-primary text-primary-foreground" };
  }

  return { label: "Active", tone: "bg-secondary text-secondary-foreground" };
}

export function ReverseDemand() {
  const [demands, setDemands] = useState(defaultDemands);
  const [now, setNow] = useState(() => new Date());
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDemandId, setSelectedDemandId] = useState(null);
  const [contribution, setContribution] = useState(10);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [draft, setDraft] = useState({
    mealsRequired: 100,
    deadline: "",
    location: "",
    notes: "",
  });

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedDemand = useMemo(
    () => demands.find((demand) => demand.id === selectedDemandId) || null,
    [demands, selectedDemandId],
  );

  const createDemand = () => {
    if (!draft.deadline || !draft.location.trim() || draft.mealsRequired <= 0) {
      return;
    }

    setDemands((current) => [
      {
        id: Date.now(),
        mealsRequired: Number(draft.mealsRequired),
        deadline: new Date(draft.deadline).toISOString(),
        location: draft.location.trim(),
        notes: draft.notes.trim(),
        fulfilledMeals: 0,
        donorsCount: 0,
      },
      ...current,
    ]);

    setDraft({ mealsRequired: 100, deadline: "", location: "", notes: "" });
    setIsCreateOpen(false);
  };

  const openContribution = (demandId) => {
    setSelectedDemandId(demandId);
    setContribution(10);
    setIsOpen(true);
  };

  const submitContribution = () => {
    if (!selectedDemand) {
      return;
    }

    const donation = Math.max(1, Number(contribution) || 0);
    if (selectedDemand.fulfilledMeals >= selectedDemand.mealsRequired) {
      setIsOpen(false);
      return;
    }

    setDemands((current) =>
      current.map((demand) => {
        if (demand.id !== selectedDemand.id) {
          return demand;
        }

        const fulfilledMeals = Math.min(
          demand.mealsRequired,
          demand.fulfilledMeals + donation,
        );

        return {
          ...demand,
          fulfilledMeals,
          donorsCount: demand.donorsCount + 1,
        };
      }),
    );

    setIsOpen(false);
  };

  return (
    <section className="space-y-6">
      <Card className="rounded-xl border border-border/60 bg-card/70 shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
          <div>
            <CardTitle className="text-2xl text-foreground">
              Reverse Demand
            </CardTitle>
            <CardDescription className="max-w-2xl text-muted-foreground">
              NGOs can post meal demands, donors can contribute directly, and
              the totals update locally in real time.
            </CardDescription>
          </div>
          <Button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="rounded-full bg-primary text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5 hover:opacity-95"
          >
            Post Demand
          </Button>
        </CardHeader>
      </Card>

      <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
        <Card className="rounded-xl border border-border/60 bg-card/70 shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground">Active Demands</CardTitle>
            <CardDescription className="text-muted-foreground">
              All demand data stays in local React state.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <AnimatePresence initial={false}>
              {demands.map((demand, index) => {
                const status = getStatus(demand, now);
                const progress = Math.min(
                  100,
                  (demand.fulfilledMeals / demand.mealsRequired) * 100,
                );
                const isCompleted =
                  demand.fulfilledMeals >= demand.mealsRequired;

                return (
                  <motion.article
                    key={demand.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "0px 0px -80px 0px" }}
                    transition={{ duration: 0.35, delay: index * 0.05 }}
                    className="rounded-xl border border-border/50 bg-background/60 p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-semibold text-foreground">
                            {demand.location}
                          </h3>
                          <Badge className={status.tone}>{status.label}</Badge>
                          <Badge
                            variant="outline"
                            className="border-border/60 text-foreground"
                          >
                            {demand.donorsCount} donor
                            {demand.donorsCount === 1 ? "" : "s"}
                          </Badge>
                        </div>

                        <div className="space-y-1 text-sm text-muted-foreground">
                          <p className="flex items-center gap-2">
                            <Users className="h-4 w-4" />{" "}
                            {demand.fulfilledMeals} / {demand.mealsRequired}{" "}
                            meals fulfilled
                          </p>
                          <p className="flex items-center gap-2">
                            <Clock3 className="h-4 w-4" />{" "}
                            {formatCountdown(demand.deadline, now)}
                          </p>
                          <p className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" /> {demand.location}
                          </p>
                          {demand.notes ? (
                            <p className="text-foreground">{demand.notes}</p>
                          ) : null}
                        </div>
                      </div>

                      <div className="min-w-[170px] space-y-3 sm:text-right">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs uppercase tracking-wide text-muted-foreground">
                            <span>Fulfillment</span>
                            <span>{Math.round(progress)}%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-secondary/40">
                            <motion.div
                              className="h-full rounded-full bg-primary"
                              animate={{ width: `${progress}%` }}
                              transition={{
                                type: "spring",
                                stiffness: 120,
                                damping: 22,
                              }}
                            />
                          </div>
                        </div>

                        <Button
                          type="button"
                          onClick={() => openContribution(demand.id)}
                          disabled={isCompleted}
                          className="w-full rounded-full bg-accent text-accent-foreground transition-transform hover:-translate-y-0.5 hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isCompleted ? "Completed" : "Contribute"}
                        </Button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>

            {demands.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border/60 px-4 py-8 text-center text-sm text-muted-foreground">
                No active demands yet.
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-border/60 bg-card/60 shadow-sm">
          <CardHeader>
            <CardTitle className="text-foreground">Demand Rules</CardTitle>
            <CardDescription className="text-muted-foreground">
              Designed to fit the existing palette and interaction style.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-foreground">
            <div className="rounded-xl bg-background/70 p-3 shadow-sm">
              Multiple donors can contribute to the same demand.
            </div>
            <div className="rounded-xl bg-background/70 p-3 shadow-sm">
              Once fulfilled meals reach the target, the demand is marked
              completed.
            </div>
            <div className="rounded-xl bg-background/70 p-3 shadow-sm">
              Urgent demands are highlighted when less than 2 hours remain.
            </div>
            <div className="rounded-xl bg-background/70 p-3 shadow-sm">
              Everything is stored locally in component state only.
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="border border-border/60 bg-card sm:max-w-lg">
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.25 }}
          >
            <DialogHeader>
              <DialogTitle className="text-foreground">
                Post a Demand
              </DialogTitle>
              <DialogDescription>
                Enter the demand details for NGOs to track and donors to
                fulfill.
              </DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="mealsRequired">Meals Required</Label>
                <Input
                  id="mealsRequired"
                  type="number"
                  min="1"
                  value={draft.mealsRequired}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      mealsRequired: Number(event.target.value),
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deadline">Deadline</Label>
                <Input
                  id="deadline"
                  type="datetime-local"
                  value={draft.deadline}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      deadline: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={draft.location}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      location: event.target.value,
                    }))
                  }
                  placeholder="e.g. Downtown NGO center"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={draft.notes}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      notes: event.target.value,
                    }))
                  }
                  placeholder="Optional context or meal preferences"
                />
              </div>
              <Button
                type="button"
                onClick={createDemand}
                className="w-full bg-primary text-primary-foreground hover:opacity-95"
              >
                Create Demand
              </Button>
            </div>
          </motion.div>
        </DialogContent>
      </Dialog>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="border border-border/60 bg-card sm:max-w-md">
          <motion.div
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 32, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <DialogHeader>
              <DialogTitle className="text-foreground">
                Contribute Meals
              </DialogTitle>
              <DialogDescription>
                {selectedDemand
                  ? `Support the demand at ${selectedDemand.location}.`
                  : "Enter the number of meals to contribute."}
              </DialogDescription>
            </DialogHeader>

            {selectedDemand ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-xl bg-background/70 p-3 text-sm text-foreground">
                  <p className="font-medium">
                    {selectedDemand.fulfilledMeals} /{" "}
                    {selectedDemand.mealsRequired} meals fulfilled
                  </p>
                  <p className="text-muted-foreground">
                    {formatCountdown(selectedDemand.deadline, now)}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contribution">Meals to contribute</Label>
                  <Input
                    id="contribution"
                    type="number"
                    min="1"
                    max={Math.max(
                      1,
                      selectedDemand.mealsRequired -
                        selectedDemand.fulfilledMeals,
                    )}
                    value={contribution}
                    onChange={(event) =>
                      setContribution(Number(event.target.value))
                    }
                  />
                </div>

                <Button
                  type="button"
                  onClick={submitContribution}
                  className="w-full bg-accent text-accent-foreground hover:opacity-95"
                >
                  Confirm Contribution
                </Button>
              </div>
            ) : null}
          </motion.div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

export default ReverseDemand;
