// ============================================================
// Lead Status Select (Transition Dropdown)
// ============================================================

"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LeadStatusBadge } from "./lead-status-badge";
import { STATUS_CONFIG } from "@/lib/constants";
import { getValidTransitions, isTerminalStatus } from "@/lib/transitions";
import type { LeadStatus } from "@/types/lead";

interface LeadStatusSelectProps {
  currentStatus: LeadStatus;
  onStatusChange: (status: LeadStatus) => void;
  disabled?: boolean;
}

export function LeadStatusSelect({
  currentStatus,
  onStatusChange,
  disabled = false,
}: LeadStatusSelectProps) {
  const validTransitions = getValidTransitions(currentStatus);
  const isTerminal = isTerminalStatus(currentStatus);

  if (isTerminal || validTransitions.length === 0) {
    return <LeadStatusBadge status={currentStatus} />;
  }

  return (
    <Select
      value={currentStatus}
      onValueChange={(value) => onStatusChange(value as LeadStatus)}
      disabled={disabled}
    >
      <SelectTrigger
        className="w-auto h-auto border-0 bg-transparent p-0 shadow-none focus:ring-0"
        aria-label="Change lead status"
      >
        <SelectValue>
          <LeadStatusBadge status={currentStatus} />
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {validTransitions.map((status) => (
          <SelectItem key={status} value={status}>
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${STATUS_CONFIG[status].dotClass}`}
                aria-hidden="true"
              />
              {STATUS_CONFIG[status].label}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
