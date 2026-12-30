import { forwardRef, useCallback, useId, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import checkIcon from '../../assets/check-circle-round.svg';
import closeIcon from '../../assets/close.svg';
import deleteIcon from '../../assets/delete-outline.svg';
import descriptionIcon from '../../assets/description.svg';
import errorIcon from '../../assets/error-round.svg';
import downloadIcon from '../../assets/file-download.svg';
import uploadIcon from '../../assets/file-upload.svg';
import imageIcon from '../../assets/image.svg';
import scheduleIcon from '../../assets/schedule.svg';
import tableIcon from '../../assets/table-chart.svg';
import warningIcon from '../../assets/warning-round.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';
import { ProgressBar } from '../ProgressBar/ProgressBar';
import { TextButton } from '../TextButton/TextButton';
import { Tooltip } from '../Tooltip/Tooltip';

/*
 * File item (Figma "Components / Forms → File item", set 1497:6683): one file and where it stands. Used in the File
 * uploader's list and in read-only file lists.
 *  - state: Waiting, Uploading, Processing, Uploaded, Failed. Always an icon and words, never color alone.
 *  - layout: Row from 480 px of its own width, Stacked below. "auto" (default) measures it (UP-012).
 *  - actions: each button appears when its handler is given (Figma "Show remove", "Show retry"…). Cancel shows only
 *    while uploading, Retry only when failed, Replace and Download only once uploaded, as Figma draws them. Leave
 *    onRetry out when trying again can't work (wrong type, too large, damaged).
 *
 * Every word comes from the product; `text` replaces the built-in English. Action names include the file name.
 * The item does not announce changes: the uploader owns one live region, and moves focus after Remove or Cancel.
 * After Retry, focus stays on the item.
 */
export type FileItemState = 'waiting' | 'uploading' | 'processing' | 'uploaded' | 'failed';
export type FileItemKind = 'document' | 'spreadsheet' | 'image';
export type FileItemLayout = 'auto' | 'row' | 'stacked';

export interface FileItemText {
  remove: string;
  cancel: string;
  retry: string;
  replace: string;
  download: string;
  /** Accessible names. */
  removeName: (file: string) => string;
  cancelName: (file: string) => string;
  retryName: (file: string) => string;
  replaceName: (file: string) => string;
  downloadName: (file: string) => string;
  uploadingName: (file: string) => string;
  processingName: (file: string) => string;
  /** Read before the message of a failed file; not shown. */
  failedPrefix: string;
}

const TEXT: FileItemText = {
  remove: 'Remove',
  cancel: 'Cancel',
  retry: 'Retry',
  replace: 'Replace',
  download: 'Download',
  removeName: (f) => `Remove ${f}`,
  cancelName: (f) => `Cancel upload of ${f}`,
  retryName: (f) => `Retry ${f}`,
  replaceName: (f) => `Replace ${f}`,
  downloadName: (f) => `Download ${f}`,
  uploadingName: (f) => `Uploading ${f}`,
  processingName: (f) => `Processing ${f}`,
  failedPrefix: 'Failed:',
};

export interface FileItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Figma "File name". */
  name: string;
  /** Figma "State". */
  state: FileItemState;
  /** The status line for this state: "Waiting · 640 KB", "Uploading · 64% of 4.8 MB", or the error message. */
  detail: string;
  /** Figma "Warning message": shown under an uploaded file, e.g. a repeated name. */
  warning?: string;
  /** 0 to 100 while uploading. Leave it out when unknown. */
  progress?: number;
  /** Figma "Media kind". Default document. */
  kind?: FileItemKind;
  /** Figma Media "Thumbnail": a 40 px preview. The icon shows if it fails to load. */
  thumbnailSrc?: string;
  /** Figma "Layout". Default "auto". */
  layout?: FileItemLayout;
  onRemove?: () => void;
  onCancel?: () => void;
  onRetry?: () => void;
  onReplace?: () => void;
  onDownload?: () => void;
  text?: Partial<FileItemText>;
}

/** Figma "Row for containers 480 px and wider". */
const ROW_FROM = 480;

const kinds = {
  document: { src: descriptionIcon, width: 16, height: 20 },
  spreadsheet: { src: tableIcon, width: 19, height: 18 },
  image: { src: imageIcon, width: 18, height: 18 },
};

const statuses: Record<FileItemState, { src: string; width: number; height: number; color: string }> = {
  waiting: { src: scheduleIcon, width: 20, height: 20, color: 'text-secondary' },
  uploading: { src: uploadIcon, width: 16, height: 16, color: 'icon-feedback-info' },
  processing: { src: scheduleIcon, width: 20, height: 20, color: 'text-secondary' },
  uploaded: { src: checkIcon, width: 20, height: 20, color: 'icon-feedback-success' },
  failed: { src: errorIcon, width: 20, height: 20, color: 'icon-feedback-error' },
};

// Figma binds the 40 px icon buttons to input/target/icon-button (44 px on touch). The touch floor gives the same.
const target = 'min-h-[var(--vc-input-target-min-size)] min-w-[var(--vc-input-target-min-size)]';

/** The end of the name that always stays visible: the extension and four characters before it. */
function tailLength(name: string): number {
  const dot = name.lastIndexOf('.');
  const ext = dot > 0 ? name.length - dot : 0;
  return Math.min(name.length, ext > 0 && ext <= 8 ? ext + 4 : 8);
}

/** Row: cut in the middle, with the full name in a tooltip when cut. Stacked: wrap, preferably after _ and -. */
function FileName({ name, stacked, id }: { name: string; stacked: boolean; id: string }) {
  const head = useRef<HTMLSpanElement | null>(null);
  const [cut, setCut] = useState(false);

  useLayoutEffect(() => {
    const el = head.current;
    if (!el) { setCut(false); return; }
    const measure = () => setCut(el.scrollWidth > el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [name, stacked]);

  if (stacked) {
    return (
      <span id={id} data-vc-part="name" className="type-label-control text-primary [overflow-wrap:anywhere]">
        {name.split(/(?<=[_-])/).map((part, i) => <span key={i}>{part}<wbr /></span>)}
      </span>
    );
  }
  const at = name.length - tailLength(name);
  return (
    <Tooltip content={name} disabled={!cut}>
      <span
        data-vc-part="name"
        data-cut={cut}
        tabIndex={cut ? 0 : undefined}
        role={cut ? 'group' : undefined}
        aria-labelledby={cut ? id : undefined}
        className="flex min-w-0 max-w-full self-start rounded-small type-label-control text-primary focus-visible:focus-ring"
      >
        <span id={id} className="sr-only">{name}</span>
        <span ref={head} aria-hidden className="min-w-0 truncate whitespace-pre">{name.slice(0, at)}</span>
        <span aria-hidden className="shrink-0 whitespace-pre">{name.slice(at)}</span>
      </span>
    </Tooltip>
  );
}

function Media({ kind, thumbnailSrc }: { kind: FileItemKind; thumbnailSrc?: string }) {
  const [broken, setBroken] = useState<string>();
  if (thumbnailSrc && broken !== thumbnailSrc) {
    return <img data-vc-part="media" src={thumbnailSrc} alt="" onError={() => setBroken(thumbnailSrc)} className="size-10 shrink-0 rounded-small object-cover" />;
  }
  return (
    <span data-vc-part="media" data-kind={kind} className="flex size-6 shrink-0">
      <Glyph {...kinds[thumbnailSrc ? 'image' : kind]} size={24} className="text-secondary" />
    </span>
  );
}

function StatusLine({ icon, children, part, className }: { icon: { src: string; width: number; height: number; color: string }; children: ReactNode; part: string; className: string }) {
  return (
    <span data-vc-part={part} className="flex items-start gap-1">
      <Glyph src={icon.src} width={icon.width} height={icon.height} size={16} className={icon.color} />
      <span className={cx('min-w-0 type-meta-default [overflow-wrap:anywhere]', className)}>{children}</span>
    </span>
  );
}

export const FileItem = forwardRef<HTMLDivElement, FileItemProps>(function FileItem(
  { name, state, detail, warning, progress, kind = 'document', thumbnailSrc, layout = 'auto', onRemove, onCancel, onRetry, onReplace, onDownload, text, className, ...rest },
  ref,
) {
  const t = { ...TEXT, ...text };
  const id = useId();
  const root = useRef<HTMLDivElement | null>(null);
  const dismissButton = useRef<HTMLButtonElement | null>(null);
  const retried = useRef(false);
  const [narrow, setNarrow] = useState(false);
  const stacked = layout === 'stacked' || (layout === 'auto' && narrow);

  const setRoot = useCallback((node: HTMLDivElement | null) => {
    root.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  }, [ref]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || layout !== 'auto') return;
    const measure = () => setNarrow(el.offsetWidth > 0 && el.offsetWidth < ROW_FROM);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [layout]);

  // Retry removes its own button. Keep focus on the item: on Cancel or Remove, else on the item itself.
  useLayoutEffect(() => {
    if (!retried.current || state === 'failed') return;
    retried.current = false;
    if (document.activeElement && document.activeElement !== document.body) return;
    (dismissButton.current ?? root.current)?.focus();
  }, [state]);

  const uploading = state === 'uploading';
  const uploaded = state === 'uploaded';
  const failed = state === 'failed';
  const dismiss = uploading ? onCancel : onRemove;

  const textAction = (label: string, accessibleName: string, onClick: () => void) =>
    stacked ? (
      <Button variant="secondary" size="small" className="self-start" aria-label={accessibleName} onClick={onClick}>{label}</Button>
    ) : (
      <TextButton size="small" aria-label={accessibleName} onClick={onClick}>{label}</TextButton>
    );
  const actions = (
    <>
      {failed && onRetry ? textAction(t.retry, t.retryName(name), () => { retried.current = true; onRetry(); }) : null}
      {uploaded && onReplace ? textAction(t.replace, t.replaceName(name), onReplace) : null}
    </>
  );

  return (
    <div
      ref={setRoot}
      tabIndex={-1}
      data-vc-component="file-item"
      data-state={state}
      data-layout={stacked ? 'stacked' : 'row'}
      className={cx(
        'flex w-full min-h-[var(--vc-density-list-item-min-height)] gap-3 bg-surface px-3 py-[var(--vc-density-control-padding-y-md)] focus-visible:focus-ring',
        stacked ? 'items-start' : 'items-center',
        className,
      )}
      {...rest}
    >
      <Media kind={kind} thumbnailSrc={thumbnailSrc} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <FileName name={name} stacked={stacked} id={`${id}-name`} />
        <StatusLine part="status" icon={statuses[state]} className={failed ? 'text-[var(--vc-color-feedback-error-text)]' : 'text-secondary'}>
          {failed ? <span className="sr-only">{t.failedPrefix} </span> : null}
          {detail}
        </StatusLine>
        {uploaded && warning ? (
          <StatusLine part="warning" icon={{ src: warningIcon, width: 19.06, height: 17.01, color: 'icon-feedback-warning' }} className="text-secondary">{warning}</StatusLine>
        ) : null}
        {uploading || state === 'processing' ? (
          <ProgressBar aria-label={uploading ? t.uploadingName(name) : t.processingName(name)} value={uploading ? progress : undefined} />
        ) : null}
        {stacked ? actions : null}
      </div>
      {stacked ? null : actions}
      {uploaded && onDownload ? (
        <Tooltip content={t.download}>
          <IconButton className={target} aria-label={t.downloadName(name)} onClick={onDownload} icon={<Glyph src={downloadIcon} width={16} height={16} />} />
        </Tooltip>
      ) : null}
      {dismiss ? (
        // One button for Cancel and Remove, so focus stays on it when the state changes.
        <Tooltip key="dismiss" content={uploading ? t.cancel : t.remove}>
          <IconButton
            ref={dismissButton}
            className={target}
            aria-label={uploading ? t.cancelName(name) : t.removeName(name)}
            onClick={dismiss}
            icon={uploading ? <Glyph src={closeIcon} width={14} height={14} /> : <Glyph src={deleteIcon} width={14} height={18} />}
          />
        </Tooltip>
      ) : null}
    </div>
  );
});
