import { forwardRef, useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ChangeEvent, type DragEvent, type HTMLAttributes, type MouseEvent } from 'react';
import errorIcon from '../../assets/error-round.svg';
import uploadIcon from '../../assets/file-upload.svg';
import infoIcon from '../../assets/info-round.svg';
import warningIcon from '../../assets/warning-round.svg';
import { cx } from '../../utils/cx';
import { Glyph } from '../../utils/Glyph';
import { Button } from '../Button/Button';
import { FileItem, type FileItemKind, type FileItemState, type FileItemText } from '../FileItem/FileItem';
import { RequiredMark } from '../shared/FieldParts';
import { TextButton } from '../TextButton/TextButton';

/*
 * File uploader (Figma "Components / Forms → File uploader", set 1499:7011): choose, upload and manage files.
 *  - appearance: "drop-zone", or "button" for side panels, forms and dialogs. Without a fine pointer the drop zone
 *    renders as the button, so there is no drag wording on a phone (UP-008).
 *  - layout: wide from 480 px of its own width, narrow below. "auto" (default) measures it. Capped at 720 px (UP-018).
 *
 * The component is controlled and does not upload. onSelect hands the chosen files to the product, which validates
 * them, stores them and passes back `files` with a state per file (UP-014: flag unusable files as "failed" at once).
 * The component enforces only the count: `multiple` and `maxFiles`. Files over it come back in `leftOut`, never
 * silently dropped; say so with `message`. `accept` filters the picker but not a drop, so validate type and size.
 *
 * Accessibility: the Browse/Add button is the only tab stop of the drop zone, described by the restrictions and the
 * message. One polite live region announces counts and removals, never percentages. After Remove or Cancel, focus
 * moves to the next file, else the previous, else the add button. A file dropped outside the zone is not opened.
 */
export interface FileUploaderFile {
  id: string;
  name: string;
  state: FileItemState;
  /** The status line or error message. */
  detail: string;
  warning?: string;
  progress?: number;
  kind?: FileItemKind;
  thumbnailSrc?: string;
  /** Offer Retry on a failed file. Only for failures that can work again (network, time-out, server). */
  retryable?: boolean;
}

export interface FileUploaderSelection {
  /** Files over the count limit. With `multiple={false}`, choosing several accepts none. */
  leftOut: File[];
  /** Set when the choice came from a file's Replace button. */
  replaceId?: string;
}

export interface FileUploaderText {
  browse: string;
  choose: string;
  add: string;
  instruction: string;
  moreInstruction: string;
  dragOver: string;
  unsupported: string;
  required: string;
  retryAll: string;
  showMore: (hidden: number) => string;
  showLess: string;
  limit: (max: number) => string;
  summary: (uploaded: number, total: number, failed: number) => string;
  removed: (file: string) => string;
}

const TEXT: FileUploaderText = {
  browse: 'Browse files',
  choose: 'Choose files',
  add: 'Add files',
  instruction: 'Drag and drop files here, or browse',
  moreInstruction: 'Drag more files here, or browse',
  dragOver: 'Drop files to add them',
  unsupported: 'This file type isn’t supported',
  required: 'Required',
  retryAll: 'Retry all',
  showMore: (n) => `Show ${n} uploaded ${n === 1 ? 'file' : 'files'}`,
  showLess: 'Hide uploaded files',
  limit: (n) => `${n} of ${n} files added. Remove a file to add another.`,
  summary: (uploaded, total, failed) => {
    const done = total === 0 ? 'No files.' : `${uploaded} of ${total} ${total === 1 ? 'file' : 'files'} uploaded.`;
    return failed > 0 ? `${done} ${failed} ${failed === 1 ? 'needs' : 'need'} attention.` : done;
  },
  removed: (f) => `${f} removed.`,
};

export interface FileUploaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onSelect' | 'onDrop'> {
  /** Figma "Label": the accessible name of the group. */
  label: string;
  hideLabel?: boolean;
  required?: boolean;
  /** Figma "Restrictions": accepted types and limits, in words. */
  restrictions?: string;
  appearance?: 'drop-zone' | 'button';
  layout?: 'auto' | 'wide' | 'narrow';
  files: readonly FileUploaderFile[];
  onSelect: (files: File[], selection: FileUploaderSelection) => void;
  /** Remove, and Cancel while uploading. Leave out for a list that can't be changed. */
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  /** Offered in the summary from two retryable failures. */
  onRetryAll?: () => void;
  onDownload?: (id: string) => void;
  /** Passed to the file input, e.g. ".pdf,image/png". */
  accept?: string;
  /** Default true. False: one file, with Replace on its row. */
  multiple?: boolean;
  maxFiles?: number;
  disabled?: boolean;
  /** A message about the choice as a whole, e.g. a missing required file. Messages about one file go on its row. */
  message?: { tone: 'info' | 'warning' | 'error'; text: string };
  text?: Partial<FileUploaderText>;
  itemText?: Partial<FileItemText>;
}

/** Figma "Wide for containers 480 px and wider". */
const WIDE_FROM = 480;
/** From this many files, uploaded ones collapse. */
const COLLAPSE_FROM = 10;

const FINE = '(any-pointer: fine)';
function subscribeFine(onChange: () => void) {
  const m = window.matchMedia(FINE);
  m.addEventListener('change', onChange);
  return () => m.removeEventListener('change', onChange);
}
const useFinePointer = () => useSyncExternalStore(subscribeFine, () => window.matchMedia(FINE).matches, () => true);

const hasFiles = (e: { dataTransfer: DataTransfer | null }) => !!e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files');

/** Browsers hide names during a drag, so only a list made of MIME types can be checked before the drop. */
function unsupported(accept: string | undefined, items: DataTransferItemList): boolean {
  const list = accept?.split(',').map((s) => s.trim()).filter(Boolean) ?? [];
  if (list.length === 0 || list.some((a) => !a.includes('/'))) return false;
  return Array.from(items).some((i) => i.type !== '' && !list.some((a) => (a.endsWith('/*') ? i.type.startsWith(a.slice(0, -1)) : i.type === a)));
}

const tones = {
  info: { src: infoIcon, width: 20, height: 20, icon: 'icon-feedback-info', text: 'text-primary' },
  warning: { src: warningIcon, width: 19.06, height: 17.01, icon: 'icon-feedback-warning', text: 'text-primary' },
  error: { src: errorIcon, width: 20, height: 20, icon: 'icon-feedback-error', text: 'text-[var(--vc-color-feedback-error-text)]' },
};

function MessageLine({ tone, text }: { tone: keyof typeof tones; text: string }) {
  const t = tones[tone];
  return (
    <span data-vc-part="message" data-tone={tone} className="flex items-start gap-1">
      <Glyph src={t.src} width={t.width} height={t.height} size={16} className={t.icon} />
      <span className={cx('min-w-0 type-meta-default [overflow-wrap:anywhere]', t.text)}>{text}</span>
    </span>
  );
}

export const FileUploader = forwardRef<HTMLDivElement, FileUploaderProps>(function FileUploader(
  { label, hideLabel = false, required = false, restrictions, appearance = 'drop-zone', layout = 'auto', files, onSelect, onRemove, onRetry, onRetryAll, onDownload, accept, multiple = true, maxFiles, disabled = false, message, text, itemText, className, ...rest },
  ref,
) {
  const t = { ...TEXT, ...text };
  const id = useId();
  const root = useRef<HTMLDivElement | null>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const addButton = useRef<HTMLButtonElement | null>(null);
  const list = useRef<HTMLUListElement | null>(null);
  const replacing = useRef<string | undefined>(undefined);
  const removing = useRef<{ id: string; name: string; index: number } | null>(null);
  const [narrowBox, setNarrowBox] = useState(false);
  const [drag, setDrag] = useState<'over' | 'unsupported' | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const finePointer = useFinePointer();

  const narrow = layout === 'narrow' || (layout === 'auto' && narrowBox);
  const zone = appearance === 'drop-zone' && finePointer;
  const limit = multiple ? maxFiles : 1;
  const count = files.length;
  const full = limit !== undefined && count >= limit;
  const uploaded = files.filter((f) => f.state === 'uploaded').length;
  const failed = files.filter((f) => f.state === 'failed').length;
  const retryable = files.filter((f) => f.state === 'failed' && f.retryable).length;
  const collapsible = count >= COLLAPSE_FROM && uploaded > 0;
  const shown = collapsible && !expanded ? files.filter((f) => f.state !== 'uploaded') : files;
  const summary = t.summary(uploaded, count, failed);

  const setRoot = useCallback((node: HTMLDivElement | null) => {
    root.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  }, [ref]);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || layout !== 'auto') return;
    const measure = () => setNarrowBox(el.offsetWidth > 0 && el.offsetWidth < WIDE_FROM);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [layout]);

  // A file dropped beside the zone must not replace the page.
  useEffect(() => {
    const block = (e: globalThis.DragEvent) => {
      if (!hasFiles(e) || e.defaultPrevented) return;
      e.preventDefault();
      if (e.type === 'dragover' && e.dataTransfer) e.dataTransfer.dropEffect = 'none';
    };
    window.addEventListener('dragover', block);
    window.addEventListener('drop', block);
    return () => { window.removeEventListener('dragover', block); window.removeEventListener('drop', block); };
  }, []);

  // After a change: announce new counts and removals, then move focus if Remove or Cancel took it away.
  const said = useRef(summary);
  useLayoutEffect(() => {
    const asked = removing.current;
    const gone = asked && !files.some((f) => f.id === asked.id) ? asked : null;
    if (said.current !== summary || gone) setAnnouncement(gone ? `${t.removed(gone.name)} ${summary}` : summary);
    said.current = summary;
    if (!gone) return;
    removing.current = null;
    if (document.activeElement && document.activeElement !== document.body) return;
    const rows = list.current?.querySelectorAll<HTMLElement>('[data-vc-component="file-item"]') ?? [];
    const row = rows[gone.index] ?? rows[gone.index - 1];
    const target = row ? Array.from(row.querySelectorAll('button')).pop() ?? row : addButton.current;
    target?.focus();
  }, [files, summary]);

  const open = (replaceId?: string) => {
    replacing.current = replaceId;
    input.current?.click();
  };

  const take = (chosen: File[]) => {
    const replaceId = replacing.current;
    replacing.current = undefined;
    if (chosen.length === 0 || disabled) return;
    const room = replaceId || !multiple ? 1 : limit === undefined ? Infinity : Math.max(0, limit - count);
    const tooMany = !multiple && chosen.length > 1;
    const accepted = tooMany ? [] : chosen.slice(0, room);
    onSelect(accepted, { leftOut: tooMany ? chosen : chosen.slice(accepted.length), replaceId });
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(e.target.files ?? []);
    e.target.value = ''; // the same file can be chosen again
    take(chosen);
  };

  const dragProps = {
    onDragOver: (e: DragEvent<HTMLElement>) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      const no = disabled || unsupported(accept, e.dataTransfer.items);
      e.dataTransfer.dropEffect = no ? 'none' : 'copy';
      setDrag(disabled ? null : no ? 'unsupported' : 'over');
    },
    onDragLeave: (e: DragEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(null);
    },
    onDrop: (e: DragEvent<HTMLElement>) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setDrag(null);
      replacing.current = undefined;
      take(Array.from(e.dataTransfer.files));
    },
  };
  // The whole zone opens the picker for a pointer; the button inside is the only control.
  const zoneClick = (e: MouseEvent<HTMLElement>) => {
    if (!disabled && !(e.target as HTMLElement).closest('button')) open();
  };

  const describedBy = [restrictions ? `${id}-restrictions` : null, required ? `${id}-required` : null, message ? `${id}-message` : null].filter(Boolean).join(' ') || undefined;
  const addProps = { ref: addButton, variant: 'secondary' as const, disabled, onClick: () => open(), 'aria-describedby': describedBy };
  const showList = count > 0;
  const zoneRestrictions = restrictions ? (
    <span id={`${id}-restrictions`} className={cx('type-meta-default', disabled ? 'text-disabled' : 'text-secondary')}>{restrictions}</span>
  ) : null;

  return (
    <div
      ref={setRoot}
      role="group"
      aria-labelledby={`${id}-label`}
      data-vc-component="file-uploader"
      data-appearance={zone ? 'drop-zone' : 'button'}
      data-layout={narrow ? 'narrow' : 'wide'}
      className={cx('flex w-full max-w-180 flex-col gap-3', className)}
      {...rest}
    >
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={onChange} />
      <div className={cx('flex flex-col gap-1', hideLabel && zone && 'sr-only')}>
        <span id={`${id}-label`} className={cx('type-label-control text-primary [overflow-wrap:anywhere]', hideLabel && 'sr-only')}>
          {label}
          {required ? <RequiredMark className="ml-1 text-[var(--vc-color-feedback-error-text)]" /> : null}
        </span>
        {required ? <span id={`${id}-required`} className="sr-only">{t.required}</span> : null}
        {!zone && restrictions ? <span id={`${id}-restrictions`} className="type-meta-default text-secondary">{restrictions}</span> : null}
      </div>

      {zone && !showList ? (
        <div
          {...dragProps}
          onClick={zoneClick}
          data-vc-part="drop-zone"
          data-state={disabled ? 'disabled' : drag ?? (message?.tone === 'error' ? 'error' : 'default')}
          className={cx(
            'flex flex-col items-center rounded-container text-center',
            narrow ? 'gap-2 p-4' : 'gap-3 p-6',
            disabled ? 'cursor-not-allowed border border-dashed border-subtle bg-surface'
              : drag === 'over' ? 'cursor-pointer border-2 border-[var(--vc-color-action-primary-background)] bg-surface-selected'
              : drag === 'unsupported' ? 'cursor-pointer border-2 border-feedback-error bg-feedback-error'
              : cx('cursor-pointer border border-dashed bg-surface hover:bg-canvas', message?.tone === 'error' ? 'border-feedback-error' : 'border-default hover:border-strong'),
          )}
        >
          {narrow ? null : (
            <Glyph src={uploadIcon} width={16} height={16} size={32} className={disabled ? 'text-disabled' : drag === 'over' ? 'text-[var(--vc-color-action-primary-background)]' : drag === 'unsupported' ? 'icon-feedback-error' : 'text-secondary'} />
          )}
          <span className={cx('type-label-control', disabled ? 'text-disabled' : 'text-primary')}>
            {drag === 'over' ? t.dragOver : drag === 'unsupported' ? t.unsupported : t.instruction}
          </span>
          <Button {...addProps}>{t.browse}</Button>
          {zoneRestrictions}
        </div>
      ) : null}

      {!zone && !full ? (
        <Button {...addProps} size={narrow ? 'large' : 'small'} className={narrow ? 'w-full' : 'self-start'} leadingIcon={<Glyph src={uploadIcon} width={16} height={16} />}>
          {showList ? t.add : t.choose}
        </Button>
      ) : null}

      {showList ? (
        <div data-vc-part="file-list" className="flex flex-col divide-y divide-[var(--vc-color-border-subtle)] overflow-hidden rounded-container border border-default bg-surface">
          {zone && !full ? (
            <div
              {...dragProps}
              onClick={zoneClick}
              data-vc-part="add-area"
              data-state={drag ?? 'default'}
              className={cx(
                'flex gap-3 px-3 py-[var(--vc-density-control-padding-y-md)]',
                narrow ? 'flex-col items-start gap-2' : 'items-center',
                disabled ? 'cursor-not-allowed' : 'cursor-pointer',
                drag === 'over' && 'border-2 border-[var(--vc-color-action-primary-background)] bg-surface-selected',
                drag === 'unsupported' && 'border-2 border-feedback-error bg-feedback-error',
              )}
            >
              {narrow ? null : <Glyph src={uploadIcon} width={16} height={16} size={24} className={drag === 'over' ? 'text-[var(--vc-color-action-primary-background)]' : 'text-secondary'} />}
              <span className={cx('flex min-w-0 flex-col gap-1', !narrow && 'flex-1')}>
                <span className={cx('type-label-control', disabled ? 'text-disabled' : 'text-primary')}>
                  {drag === 'over' ? t.dragOver : drag === 'unsupported' ? t.unsupported : t.moreInstruction}
                </span>
                {zoneRestrictions}
              </span>
              <Button {...addProps} size="small">{t.add}</Button>
            </div>
          ) : null}
          {full && multiple && limit !== undefined ? (
            <div data-vc-part="limit" className="p-3">
              <MessageLine tone="info" text={t.limit(limit)} />
            </div>
          ) : null}
          {multiple && count > 1 ? (
            <div data-vc-part="summary" className={cx('flex gap-2 bg-surface-subtle px-3 py-2', narrow ? 'flex-col items-start' : 'items-center')}>
              <span className={cx('type-label-status text-primary', !narrow && 'flex-1')}>{summary}</span>
              {onRetryAll && retryable > 1 ? <TextButton size="small" onClick={onRetryAll}>{t.retryAll}</TextButton> : null}
            </div>
          ) : null}
          <ul ref={list} aria-labelledby={`${id}-label`} className="m-0 flex list-none flex-col divide-y divide-[var(--vc-color-border-subtle)] p-0">
            {shown.map((file, index) => {
              const dismiss = onRemove ? () => { removing.current = { id: file.id, name: file.name, index }; onRemove(file.id); } : undefined;
              return (
                <li key={file.id}>
                  <FileItem
                    name={file.name}
                    state={file.state}
                    detail={file.detail}
                    warning={file.warning}
                    progress={file.progress}
                    kind={file.kind}
                    thumbnailSrc={file.thumbnailSrc}
                    layout={narrow ? 'stacked' : 'row'}
                    onRemove={dismiss}
                    onCancel={dismiss}
                    onRetry={onRetry && file.retryable ? () => onRetry(file.id) : undefined}
                    onReplace={!multiple && !disabled ? () => open(file.id) : undefined}
                    onDownload={onDownload ? () => onDownload(file.id) : undefined}
                    text={itemText}
                  />
                </li>
              );
            })}
          </ul>
          {collapsible ? (
            <div className="p-1">
              <TextButton size="small" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
                {expanded ? t.showLess : t.showMore(uploaded)}
              </TextButton>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Both regions stay in the page, so a later change is announced. */}
      <div id={`${id}-message`} aria-live="polite" className={message ? undefined : 'sr-only'}>
        {message ? <MessageLine tone={message.tone} text={message.text} /> : null}
      </div>
      <div role="status" className="sr-only">{announcement}</div>
    </div>
  );
});
