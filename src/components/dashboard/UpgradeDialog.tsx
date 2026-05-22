import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";

export function UpgradeDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { upgrade } = useAuth();
  const confirm = () => {
    upgrade();
    onOpenChange(false);
    toast.success("Welcome to AfriMin Pro", {
      description: "Premium briefs and video unlocked across the workspace.",
    });
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display">
            <Sparkles className="h-5 w-5 text-accent" /> Upgrade to Pro
          </DialogTitle>
          <DialogDescription>
            $49 / user / month — billed monthly. Cancel anytime.
          </DialogDescription>
        </DialogHeader>
        <ul className="mt-2 space-y-2 text-sm">
          {[
            "Unlimited AI briefs",
            "Premium video feed",
            "Policy & quota alerts",
            "Reports module",
            "CSV / PDF exports",
          ].map((f) => (
            <li key={f} className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 text-primary" />
              {f}
            </li>
          ))}
        </ul>
        <div className="rounded-md border border-accent/30 bg-accent/10 px-3 py-2 text-xs text-accent">
          Demo mode — no card required. Tier flips locally.
        </div>
        <div className="mt-2 flex gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="flex-1">
            Not now
          </Button>
          <Button
            onClick={confirm}
            className="flex-1 bg-accent text-accent-foreground hover:bg-accent/90"
          >
            Upgrade
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
