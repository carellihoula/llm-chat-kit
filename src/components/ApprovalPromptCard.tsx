import React from "react";
import { Check, ShieldAlert, X } from "lucide-react";
import { cn } from "../utils";
import { PendingApproval } from "../types";

interface ApprovalPromptCardProps {
  approval: PendingApproval;
  isSubmitting?: boolean;
  onDecision: (decision: "approve" | "reject") => void;
  className?: string;
}

/**
 * Human-in-the-loop banner asking the user to approve or reject a tool call before it runs.
 *
 * Args:
 *     approval (PendingApproval): Tool call waiting for a decision.
 *     isSubmitting (boolean, optional): Disables the buttons while the decision is sent.
 *     onDecision ((decision: "approve" | "reject") => void): Receives the decision.
 *     className (string, optional): Supplementary wrapper CSS classes.
 *
 * Returns:
 *     React.ReactElement: Approval banner.
 */
export const ApprovalPromptCard: React.FC<ApprovalPromptCardProps> = ({
  approval,
  isSubmitting = false,
  onDecision,
  className,
}) => {
  const formattedArgs =
    approval.arguments && Object.keys(approval.arguments).length > 0
      ? JSON.stringify(approval.arguments, null, 2)
      : null;

  return (
    <div className={cn("mx-auto w-full max-w-3xl px-4 pb-3", className)}>
      <div className="rounded-xl border border-amber-200 bg-amber-50/80 dark:border-amber-900 dark:bg-amber-950/40 p-3.5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="min-w-0 space-y-1">
              <div className="text-xs font-semibold text-amber-950 dark:text-amber-100">
                Approval required for{" "}
                <code className="rounded bg-amber-100 dark:bg-amber-900/60 px-1.5 py-0.5 font-mono text-[11px]">
                  {approval.toolName}
                </code>
              </div>
              {approval.reason && (
                <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">{approval.reason}</p>
              )}
              {formattedArgs && (
                <pre className="mt-1.5 max-h-28 overflow-auto rounded-lg border border-amber-200/80 dark:border-amber-900 bg-white/80 dark:bg-zinc-900 p-2 font-mono text-[11px] text-zinc-800 dark:text-zinc-200">
                  {formattedArgs}
                </pre>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onDecision("reject")}
              className="flex items-center h-7 px-2.5 text-xs font-medium rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 disabled:opacity-50 cursor-pointer"
            >
              <X className="w-3.5 h-3.5 mr-1" />
              Reject
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onDecision("approve")}
              className="flex items-center h-7 px-2.5 text-xs font-medium rounded-md bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 disabled:opacity-50 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 mr-1" />
              Approve
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApprovalPromptCard;
