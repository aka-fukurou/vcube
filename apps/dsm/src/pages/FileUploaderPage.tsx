import { useEffect, useRef, useState } from 'react';
import { FileUploader, type FileUploaderFile, type FileUploaderProps } from '@vcube/ui';
import { Card, Code, FigmaLink, Notes, OptionSelect, PageHeader, Section, SpecTable, TokenTable, Toggle } from '../components';

/* Example limits only: real types, sizes and counts come from the product. */
const TYPES = /\.(pdf|jpe?g|png|csv)$/i;
const MAX_MB = 10;
const MAX_FILES = 10;
const RESTRICTIONS = `PDF, JPG, PNG or CSV. Up to ${MAX_MB} MB per file. ${MAX_FILES} files maximum.`;

const size = (bytes: number) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
const kindOf = (name: string): FileUploaderFile['kind'] => (/\.csv$/i.test(name) ? 'spreadsheet' : /\.(jpe?g|png)$/i.test(name) ? 'image' : 'document');

type Demo = FileUploaderFile & { bytes: number };

/** Stands in for the product: validates, then pretends to upload. Nothing leaves the browser. */
function useDemoUpload(multiple: boolean) {
  const [files, setFiles] = useState<Demo[]>([]);
  const [message, setMessage] = useState<FileUploaderProps['message']>();
  const next = useRef(0);
  const busy = files.some((f) => f.state === 'uploading');

  useEffect(() => {
    if (!busy) return;
    const timer = window.setInterval(() => {
      setFiles((all) => all.map((f) => {
        if (f.state !== 'uploading') return f;
        const progress = (f.progress ?? 0) + 20;
        return progress >= 100
          ? { ...f, state: 'uploaded', progress: undefined, detail: `Uploaded · ${size(f.bytes)}` }
          : { ...f, progress, detail: `Uploading · ${progress}% of ${size(f.bytes)}` };
      }));
    }, 400);
    return () => window.clearInterval(timer);
  }, [busy]);

  const start = (f: Demo): Demo => ({ ...f, state: 'uploading', progress: 0, retryable: false, detail: `Uploading · 0% of ${size(f.bytes)}` });

  return {
    files,
    message,
    onSelect: ((chosen, { leftOut, replaceId }) => {
      const added = chosen.map((file): Demo => {
        const base: Demo = { id: `demo-${next.current++}`, name: file.name, bytes: file.size, kind: kindOf(file.name), state: 'waiting', detail: '' };
        if (!TYPES.test(file.name)) return { ...base, state: 'failed', detail: 'This file type isn’t supported. Choose a PDF, JPG, PNG or CSV.' };
        if (file.size > MAX_MB * 1048576) return { ...base, state: 'failed', detail: `This file is larger than ${MAX_MB} MB. Choose a smaller one.` };
        return start(base);
      });
      setFiles((all) => (replaceId ? all.flatMap((f) => (f.id === replaceId ? added : [f])) : [...all, ...added]));
      setMessage(
        leftOut.length === 0 ? undefined
          : { tone: 'warning', text: multiple ? `${leftOut.length} ${leftOut.length === 1 ? 'file wasn’t' : 'files weren’t'} added because the limit is ${MAX_FILES}.` : 'Choose one file.' },
      );
    }) satisfies FileUploaderProps['onSelect'],
    onRemove: (id: string) => { setFiles((all) => all.filter((f) => f.id !== id)); setMessage(undefined); },
    onRetry: (id: string) => setFiles((all) => all.map((f) => (f.id === id ? start(f) : f))),
    onRetryAll: () => setFiles((all) => all.map((f) => (f.state === 'failed' && f.retryable ? start(f) : f))),
    reset: () => { setFiles([]); setMessage(undefined); },
  };
}

function Playground() {
  const [appearance, setAppearance] = useState<'drop-zone' | 'button'>('drop-zone');
  const [layout, setLayout] = useState<'auto' | 'wide' | 'narrow'>('auto');
  const [single, setSingle] = useState(false);
  const [required, setRequired] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const { reset, ...demo } = useDemoUpload(!single);
  return (
    <div className="grid gap-4 @min-[60rem]:grid-cols-[minmax(0,1fr)_18rem] [&>*]:min-w-0">
      <Card data-testid="file-uploader-demo">
        <FileUploader
          label="Supporting documents"
          restrictions={single ? `PDF, JPG, PNG or CSV. Up to ${MAX_MB} MB.` : RESTRICTIONS}
          accept=".pdf,.jpg,.jpeg,.png,.csv"
          appearance={appearance}
          layout={layout}
          multiple={!single}
          maxFiles={MAX_FILES}
          required={required}
          disabled={disabled}
          {...demo}
        />
      </Card>
      <Card className="flex flex-col gap-3">
        <OptionSelect<'drop-zone' | 'button'> label="Appearance" value={appearance} options={[{ value: 'drop-zone', label: 'Drop zone' }, { value: 'button', label: 'Button' }]} onChange={setAppearance} />
        <OptionSelect<'auto' | 'wide' | 'narrow'> label="Layout" value={layout} options={[{ value: 'auto', label: 'Auto' }, { value: 'wide', label: 'Wide' }, { value: 'narrow', label: 'Narrow' }]} onChange={setLayout} />
        <Toggle label="One file only" checked={single} onChange={(v) => { setSingle(v); reset(); }} />
        <Toggle label="Required" checked={required} onChange={setRequired} />
        <Toggle label="Disabled" checked={disabled} onChange={setDisabled} />
      </Card>
    </div>
  );
}

const noop = () => {};
const made = (n: number, state: FileUploaderFile['state'], detail: string, extra?: Partial<FileUploaderFile>): FileUploaderFile => ({ id: `s${n}`, name: `Transfer_Order_TO-${10480 + n}.pdf`, state, detail, ...extra });
const MANY: FileUploaderFile[] = [
  made(1, 'failed', 'Upload interrupted. Check your connection and try again.', { retryable: true }),
  made(2, 'failed', 'Upload interrupted. Check your connection and try again.', { retryable: true }),
  ...Array.from({ length: 10 }, (_, i) => made(i + 3, 'uploaded', 'Uploaded · 640 KB')),
];

export function FileUploaderPage() {
  return (
    <>
      <PageHeader title="File uploader" intro={<>Choose, upload and manage files. Mirrors the component set <FigmaLink node="1499:7011">Components / Forms → File uploader</FigmaLink>.</>} />

      <Section title="Playground" intro="Choose or drop real files to try it. The upload is simulated and nothing leaves your browser. The limits are examples.">
        <Playground />
      </Section>

      <Section title="When to use it" intro="For attaching files to a record.">
        <Notes items={[
          <><strong className="type-heading-group">Drop zone</strong> on pages with room. <strong className="type-heading-group">Button</strong> in side panels, forms and dialogs; in a dialog allow one file.</>,
          <>State the accepted types and limits before people choose, in words.</>,
          <>“Uploaded” does not mean the form was submitted. Say so where that could be mistaken.</>,
        ]} />
      </Section>

      <Section title="Many files and a full list" intro="From ten files the uploaded ones collapse; failed files stay visible. At the limit the add control gives way to a message.">
        <div data-testid="file-uploader-many">
          <FileUploader label="Order documents" restrictions={RESTRICTIONS} files={MANY} maxFiles={12} onSelect={noop} onRemove={noop} onRetry={noop} onRetryAll={noop} />
        </div>
      </Section>

      <Section title="Messages and states" intro="A message about the choice as a whole sits under the control. A message about one file sits on its row.">
        <div className="grid gap-6" data-testid="file-uploader-states">
          <FileUploader label="Certificate of analysis" required restrictions="PDF. Up to 10 MB." files={[]} multiple={false} onSelect={noop} message={{ tone: 'error', text: 'Add the certificate to continue.' }} />
          <FileUploader label="Delivery note" restrictions="PDF. Up to 10 MB." files={[]} appearance="button" multiple={false} onSelect={noop} disabled />
        </div>
      </Section>

      <Section title="Properties and specifications" intro="From the Figma component set. Token values are provisional.">
        <SpecTable
          head={['Property', 'Value']}
          rows={[
            ['label, restrictions, required', 'The group name, the limits in words, and the asterisk.'],
            ['appearance', 'drop-zone (default) or button. Without a mouse or trackpad the drop zone renders as the button.'],
            ['layout', 'Auto (default): wide from 480 px of its own width, narrow below. Capped at 720 px.'],
            ['files', 'Controlled: id, name, state, detail, and optionally warning, progress, kind, thumbnailSrc, retryable.'],
            ['onSelect', 'The chosen files within the count limit, plus leftOut and replaceId. The product validates type and size.'],
            ['multiple, maxFiles', 'False allows one file, with Replace on its row.'],
            ['Actions', 'onRemove (also Cancel), onRetry, onRetryAll (from two retryable failures), onDownload.'],
            ['message', 'Info, warning or error, about the choice as a whole.'],
            ['text, itemText', 'Replace the built-in English.'],
          ]}
        />
      </Section>

      <Section title="Tokens" intro="File uploader has no component tokens of its own. These are the semantic tokens it uses.">
        <TokenTable paths={['color.surface.default', 'color.surface.subtle', 'color.surface.selected', 'color.canvas.default', 'color.border.default', 'color.border.strong', 'color.border.subtle', 'color.action.primary.background', 'color.feedback.error.background', 'color.feedback.error.border', 'radius.container', 'border-width.strong']} />
      </Section>

      <Section title="Usage">
        <Code>{`import { FileUploader } from '@vcube/ui';

<FileUploader label="Supporting documents"
  restrictions="PDF or JPG. Up to 10 MB per file."
  files={files} maxFiles={10} message={message}
  onSelect={(chosen, { leftOut }) => upload(chosen, leftOut)}
  onRemove={remove} onRetry={retry} />`}</Code>
      </Section>

      <Section title="Keyboard and accessibility">
        <Notes items={[
          <>Browse or Add files is a button, the only tab stop of the drop zone. Everything a drag does, it does too.</>,
          <>The button is described by the restrictions and any message.</>,
          <>One polite live region announces counts and removals, never percentages.</>,
          <>After Remove or Cancel, focus moves to the next file, else the previous one, else the add button.</>,
          <>A file dropped outside the zone is not opened by the browser.</>,
          <>Not yet verified with a person: screen-reader output (VoiceOver, NVDA), real drag and drop, iOS and Android file pickers, forced colors, slow connections and 200% or 400% zoom.</>,
        ]} />
      </Section>
    </>
  );
}
