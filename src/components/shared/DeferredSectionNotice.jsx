import { Skeleton } from '@/components/ui/skeleton';

/**
 * Placeholder for a section that streams in after the static shell.
 *
 * Skeleton only, no copy: React may emit this fallback into the HTML ahead of
 * (or instead of) the streamed section, and non-JS crawlers read it as page
 * text. "نجهز المعلومات…" there was the first sentence those crawlers saw.
 * `title` / `description` are kept for the call sites and exposed only as an
 * accessible busy label.
 */
export default function DeferredSectionNotice({ title }) {
  return (
    <div className="deferred-section-notice" aria-busy="true" aria-label={title || undefined}>
      <Skeleton className="h-6 w-2/5 rounded-md" />
      <Skeleton className="mt-4 h-4 w-full rounded-md" />
      <Skeleton className="mt-2 h-4 w-4/5 rounded-md" />
    </div>
  );
}
