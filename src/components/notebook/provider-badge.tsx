import { activeAiLabel } from "@/lib/notebook/nvidia";
import { useNotebook } from "@/lib/notebook/store";

export function ProviderBadge() {
  const aiEnabled = useNotebook((s) => s.settings.aiEnabled);
  const label = activeAiLabel();
  return (
    <p className="text-xs text-muted" aria-label={`Provider attivo: ${label}`}>
      Provider attivo: <span className="font-semibold text-ink">{label}</span>
      {aiEnabled ? "" : " · Tutor spento"}
    </p>
  );
}
