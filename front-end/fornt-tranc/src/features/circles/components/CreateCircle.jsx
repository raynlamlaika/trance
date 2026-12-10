import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Check, CircleAlert, CircleCheck, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/features/auth/hooks/useAuth";
import Dropdown from "./Dropdown";
import NumberInput from "./NumberInput";
import TermsView from "./TermsView";
// import { start } from "node:repl";


const TRUSTCIRCLE_API_BASE_URL = `http://${window.location.hostname}:8080`;
const PERIODS = [
  { value: "weekly", label: "Every week" },
  { value: "every10", label: "Every 10 days" },
  { value: "every15", label: "Every 15 days" },
  { value: "monthly", label: "Every month" },
  { value: "custom", label: "Custom…" },
];

const MIN_CONTRIBUTION = 100;
const MAX_CONTRIBUTION = 10_000;
const amountFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });
const contributionRange = `${amountFormat.format(MIN_CONTRIBUTION)} to ${amountFormat.format(MAX_CONTRIBUTION)} MLC`;

const baseSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(40, "Name is too long"),
  amount: z.coerce
    .number({ invalid_type_error: "Enter a number" })
    .min(MIN_CONTRIBUTION, `Amount must be at least ${amountFormat.format(MIN_CONTRIBUTION)} MLC`)
    .max(MAX_CONTRIBUTION, `Amount must be at most ${amountFormat.format(MAX_CONTRIBUTION)} MLC`),
  period: z.enum(PERIODS.map((p) => p.value)),
  customDays: z.string(),
  rounds: z.coerce
    .number({ invalid_type_error: "Enter a number" })
    .int("Whole number only")
    .min(2, "At least 2 rounds")
    .max(24, "At most 24 rounds"),
  maxParticipants: z.coerce
    .number({ invalid_type_error: "Enter a number" })
    .int("Whole number only")
    .min(2, "At least 2 people")
    .max(20, "At most 20 people"),
  agreed: z.literal(true, { errorMap: () => ({ message: "You must accept the policy and terms" }) }),
});

// customDays only matters when period is "custom", so it's checked here, across fields
const circleSchema = baseSchema.superRefine((data, ctx) => {
  if (data.period !== "custom") return;
  const days = Number(data.customDays);
  if (!Number.isInteger(days) || days < 1 || days > 365) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["customDays"],
      message: "Enter a whole number of days (1 to 365)",
    });
  }
});

const firstMessages = (error) =>
  Object.fromEntries(
    Object.entries(error.flatten().fieldErrors).map(([key, msgs]) => [key, msgs[0]])
  );

const getErrors = (values) => {
  const result = circleSchema.safeParse(values);
  return result.success ? {} : firstMessages(result.error);
};

const getCreateCircleErrorMessage = (error) => {
  const message = error?.message;
  if (message?.includes("TrustCircle_creatorId_name_key")) {
    return "You already created a TrustCircle with this name. Please choose another name.";
  }
  return message || "Could not create the circle.";
};

const initial = {
  name: "",
  amount: "",
  period: "monthly",
  customDays: "",
  rounds: "",
  maxParticipants: "",
  agreed: false,
  startDate: "", // today in YYYY-MM-DD
};

// TEMP fake backend: delete this when the real API exists.
// Name the circle "fail" to see the red alert.
const fakeCreateCircle = (data) =>
  new Promise((resolve, reject) =>
    setTimeout(() => {
      if (data.name.toLowerCase() === "fail") reject(new Error("Server error"));
      else resolve({ id: "CIR-" + Math.random().toString(36).slice(2, 8).toUpperCase() });
    }, 600)
  );

function FormField({ id, label, hint, error, children }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <p className="text-xs text-muted-foreground">{hint}</p>
      {children}
      {error && (
        <p role="alert" className="text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export default function CreateCircle() {
  const { accessToken } = useAuth();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null); // null | { type: "success", id } | { type: "error", message }
  const [copied, setCopied] = useState(false);

  // change one field; if it's already showing an error, re-check it live
  const update = (key, value) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: getErrors(next)[key] }));
    if (key === "period") setErrors((prev) => ({ ...prev, customDays: undefined }));
  };

  // check one field when the user leaves it
  const validateField = (key) =>
    setErrors((prev) => ({ ...prev, [key]: getErrors(values)[key] }));

  const isDirty = JSON.stringify(values) !== JSON.stringify(initial);

  const handleDiscard = () => {
    if (isDirty && !window.confirm("Discard this circle?")) return;
    setValues(initial);
    setErrors({});
    setStatus(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = circleSchema.safeParse(values);
    if (!result.success) {
      setErrors(firstMessages(result.error));
      return;
    }

    const token = accessToken || "";
    if (!token) {
      toast.error("You are not logged in.");
      return;
    }

    setSubmitting(true);
    setStatus(null);

// add    NumberOfRounds Int         
    try {
      const payload = {
        name: result.data.name || `Circle-${Math.random().toString(36).slice(2, 8)}`,
        description: "Circle created via front-end form",
        monthlyAmount: result.data.amount,
        maxMembers: Number(result.data.maxParticipants) || Math.floor(Math.random() * 6) + 5,
        startDate: new Date(Date.now() + (Math.floor(Math.random() * 30) + 1) * 86400000).toISOString(),
        cycleTimeDays: result.data.period === "custom"
          ? Number(result.data.customDays)
          : { weekly: 7, every10: 10, every15: 15, monthly: 30 }[result.data.period],
        NumberOfRounds: Number(result.data.rounds) || Math.floor(Math.random() * 5) + 3,
      };
      console.log("Submitting payload:", payload);
      const res = await fetch(`${TRUSTCIRCLE_API_BASE_URL}/trustcircle/create`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create circle");
      }
      console.log("Circle created:", data);
      setStatus({ type: "success", id: data.joinCode });
      toast.success("The circle has been created");
      setValues(initial);
      setErrors({});
    } catch (error) {
      const message = getCreateCircleErrorMessage(error);
      setStatus({ type: "error", message });
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(status.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Select the code and copy it manually.");
    }
  };

  const amount = Number(values.amount);
  const members = Number(values.maxParticipants);
  const rounds = Number(values.rounds);
  const showSummary = amount >= MIN_CONTRIBUTION && amount <= MAX_CONTRIBUTION && members > 1 && rounds > 0;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="grid items-start gap-5 md:grid-cols-2 lg:grid-cols-3">
        <FormField id="name" label="Circle name" hint="Shown to the people you invite" error={errors.name}>
          <Input
            id="name"
            value={values.name}
            onChange={(e) => update("name", e.target.value)}
            onBlur={() => validateField("name")}
            aria-invalid={!!errors.name}
          />
        </FormField>

        <FormField
          id="amount"
          label="Amount (MLC)"
          hint={`Each member’s payment per round (${contributionRange})`}
          error={errors.amount}
        >
          <NumberInput
            id="amount"
            value={values.amount}
            onValueChange={(v) => update("amount", v)}
            onBlur={() => validateField("amount")}
            min={MIN_CONTRIBUTION}
            max={MAX_CONTRIBUTION}
            invalid={!!errors.amount}
          />
        </FormField>

        <FormField id="period" label="Payment period" hint="How often members pay in" error={errors.period}>
          <Dropdown
            id="period"
            value={values.period}
            options={PERIODS}
            onValueChange={(v) => update("period", v)}
          />
          {values.period === "custom" && (
            <div className="space-y-1.5 pt-1">
              <Label htmlFor="customDays" className="text-xs font-normal text-gray-400">
                Every how many days?
              </Label>
              <NumberInput
                id="customDays"
                value={values.customDays}
                onValueChange={(v) => update("customDays", v)}
                onBlur={() => validateField("customDays")}
                min={1}
                max={365}
                invalid={!!errors.customDays}
              />
              {errors.customDays && (
                <p role="alert" className="text-xs text-red-400">{errors.customDays}</p>
              )}
            </div>
          )}
        </FormField>

        <FormField id="rounds" label="Rounds" hint="How many rounds the circle runs" error={errors.rounds}>
          <NumberInput
            id="rounds"
            value={values.rounds}
            onValueChange={(v) => update("rounds", v)}
            onBlur={() => validateField("rounds")}
            min={2}
            max={24}
            invalid={!!errors.rounds}
          />
        </FormField>

        <FormField id="maxParticipants" label="Max participants" hint="How many people can join" error={errors.maxParticipants}>
          <NumberInput
            id="maxParticipants"
            value={values.maxParticipants}
            onValueChange={(v) => update("maxParticipants", v)}
            onBlur={() => validateField("maxParticipants")}
            min={2}
            max={20}
            invalid={!!errors.maxParticipants}
          />
        </FormField>

        {showSummary && (
          <div className="self-end rounded-lg border border-border bg-background p-3 text-sm text-gray-400">
            Each round the pot is <b className="text-white">{amountFormat.format(amount * members)} MLC</b>. Over {rounds}{" "}
            rounds, each member pays <b className="text-white">{amountFormat.format(amount * rounds)} MLC</b> in total.
          </div>
        )}
      </div>

      <TermsView />

      <div className="space-y-1.5">
        <div className="flex items-start gap-2">
          <input
            id="agreed"
            type="checkbox"
            checked={values.agreed}
            onChange={(e) => update("agreed", e.target.checked)}
            aria-invalid={!!errors.agreed}
            aria-describedby={errors.agreed ? "circle-agreement-error" : undefined}
            className="mt-0.5 size-4 accent-primary"
          />
          <Label htmlFor="agreed" className="font-normal leading-snug">
            I agree to the policy and terms
          </Label>
        </div>
        {errors.agreed && (
          <p id="circle-agreement-error" role="alert" className="text-xs text-red-400">{errors.agreed}</p>
        )}
      </div>

      {/* Footer: status on the left, buttons on the right */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          {status?.type === "success" && (
            <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-2.5 text-sm text-green-400">
              <CircleCheck className="size-4 shrink-0" />
              <span>Circle created. Share this code to invite members:</span>
              <code className="rounded bg-black/30 px-2 py-0.5 font-mono text-green-300">{status.id}</code>
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy circle code"
                className="rounded p-1 transition-colors hover:bg-green-500/20"
              >
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              </button>
            </div>
          )}
          {status?.type === "error" && (
            <div role="alert" className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-400">
              <CircleAlert className="size-4 shrink-0" />
              <span>{status.message}</span>
            </div>
          )}
        </div>

        <div className="flex shrink-0 justify-end gap-3">
          <Button type="button" variant="outline" size="lg" onClick={handleDiscard}>
            Discard
          </Button>
          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? "Creating…" : "Create"}
          </Button>
        </div>
      </div>
    </form>
  );
}
