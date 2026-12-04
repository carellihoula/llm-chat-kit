import React from "react";
import { FileCode, FileText, Image as ImageIcon, Loader2, X } from "lucide-react";
import { cn } from "../../utils";
import { ChatAttachment } from "../../types";

interface AttachmentBadgesProps {
  attachments: ChatAttachment[];
  isUploading?: boolean;
  onRemove?: (attachmentId: string) => void;
  compact?: boolean;
  className?: string;
}

/**
 * Formats a byte count for display.
 *
 * Args:
 *     bytes (number): Size in bytes.
 *
 * Returns:
 *     string: Human-readable size (B, KB or MB).
 */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Picks the icon or thumbnail of an attachment from its type.
 *
 * Args:
 *     attachment (ChatAttachment): Attachment to represent.
 *     compact (boolean): Whether to use the smaller thumbnail size.
 *
 * Returns:
 *     React.ReactElement: Thumbnail or file type icon.
 */
function AttachmentIcon({ attachment, compact }: { attachment: ChatAttachment; compact: boolean }) {
  const isImage = attachment.mimeType.startsWith("image/");
  if (isImage && attachment.previewUrl) {
    return (
      <img
        src={attachment.previewUrl}
        alt={attachment.filename}
        className={cn(
          "rounded object-cover border border-zinc-200 dark:border-zinc-700 shrink-0",
          compact ? "w-7 h-7" : "w-8 h-8"
        )}
      />
    );
  }
  if (isImage) return <ImageIcon className="w-4 h-4 text-blue-600 shrink-0" />;
  if (attachment.mimeType === "application/pdf") {
    return <FileText className="w-4 h-4 text-rose-600 shrink-0" />;
  }
  return <FileCode className="w-4 h-4 text-zinc-600 dark:text-zinc-400 shrink-0" />;
}

/**
 * Chips of attached files (images, PDFs, code or text files) with optional remove buttons.
 *
 * Args:
 *     attachments (ChatAttachment[]): Files to display.
 *     isUploading (boolean, optional): Shows an uploading chip. Defaults to false.
 *     onRemove ((attachmentId: string) => void, optional): Shows a remove button when set.
 *     compact (boolean, optional): Smaller thumbnails for sent messages. Defaults to false.
 *     className (string, optional): Supplementary wrapper CSS classes.
 *
 * Returns:
 *     React.ReactElement | null: The chips, or nothing when there is nothing to show.
 */
export const AttachmentBadges: React.FC<AttachmentBadgesProps> = ({
  attachments,
  isUploading = false,
  onRemove,
  compact = false,
  className,
}) => {
  if (attachments.length === 0 && !isUploading) return null;

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {attachments.map((attachment) => (
        <div
          key={attachment.id}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 max-w-[240px]"
        >
          <AttachmentIcon attachment={attachment} compact={compact} />
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium text-[11px] text-zinc-900 dark:text-zinc-100">
              {attachment.filename}
            </div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
              {formatBytes(attachment.sizeBytes)}
            </div>
          </div>
          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(attachment.id)}
              aria-label={`Remove ${attachment.filename}`}
              className="p-0.5 text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-100 rounded transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ))}

      {isUploading && (
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-2.5 py-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Uploading...</span>
        </div>
      )}
    </div>
  );
};

export default AttachmentBadges;
