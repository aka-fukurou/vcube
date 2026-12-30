import { useEffect, useState } from 'react';
import { FileItem, type FileItemKind, type FileItemProps, type FileItemState } from '@vcube/ui';
import thumbnail from '../assets/vantagecube-cube.svg';
import { Card, Code, FigmaLink, Notes, OptionSelect, PageHeader, Section, SpecTable, TokenTable, Toggle } from '../components';

const noop = () => {};
const LONG = 'Sodium_Citrate_Certificate_of_Analysis_Batch_2026-12_Signed.pdf';

const STATES: { state: FileItemState; detail: string; progress?: number; name: string; kind: FileItemKind }[] = [
  { state: 'waiting', detail: 'Waiting · 640 KB', name: 'Transfer_Order_TO-10482.pdf', kind: 'document' },
  { state: 'uploading', detail: 'Uploading · 64% of 4.8 MB', progress: 64, name: 'Inventory_December_2026.csv', kind: 'spreadsheet' },
  { state: 'processing', detail: 'Checking file…', name: 'Warehouse_Inspection_01.jpg', kind: 'image' },
  { state: 'uploaded', detail: 'Uploaded · 2.4 MB', name: LONG, kind: 'document' },
  { state: 'failed', detail: 'Upload interrupted. Check your connection and try again.', name: 'Packing_List_TO-10482.pdf', kind: 'document' },
];

const handlers: Partial<FileItemProps> = { onRemove: noop, onCancel: noop, onRetry: noop };

/** The list the items sit in: the item itself has no border or list semantics. */
function List({ children, testId }: { children: React.ReactNode[]; testId: string }) {
  return (
    <ul className="m-0 list-none divide-y divide-[var(--vc-color-border-subtle)] overflow-hidden rounded-container border border-subtle p-0" data-testid={testId}>
      {children.map((child, i) => <li key={i}>{child}</li>)}
    </ul>
  );
}

/** Waiting → uploading → processing → uploaded, so Cancel, Retry and Remove can be tried. */
function Playground() {
  const [state, setState] = useState<FileItemState>('uploaded');
  const [layout, setLayout] = useState<'auto' | 'row' | 'stacked'>('auto');
  const [thumb, setThumb] = useState(false);
  const [removed, setRemoved] = useState(false);
  const [progress, setProgress] = useState(64);
  const current = STATES.find((s) => s.state === state)!;

  useEffect(() => { setRemoved(false); }, [state]);

  return (
    <div className="grid gap-4 @min-[60rem]:grid-cols-[minmax(0,1fr)_18rem] [&>*]:min-w-0">
      <Card className="flex min-h-40 flex-col justify-center" data-testid="file-item-demo">
        {removed ? (
          <p className="type-body-compact text-secondary" role="status">File removed. Pick a state to bring it back.</p>
        ) : (
          <FileItem
            name="Delivery_Note_DN-2291.pdf"
            state={state}
            detail={state === 'uploading' ? `Uploading · ${progress}% of 4.8 MB` : current.detail}
            progress={progress}
            layout={layout}
            thumbnailSrc={thumb ? thumbnail : undefined}
            onRemove={() => setRemoved(true)}
            onCancel={() => setRemoved(true)}
            onRetry={() => { setProgress(0); setState('uploading'); }}
            onReplace={noop}
            onDownload={noop}
          />
        )}
      </Card>
      <Card className="flex flex-col gap-3">
        <OptionSelect<FileItemState> label="State" value={state} options={STATES.map((s) => ({ value: s.state, label: s.state[0]!.toUpperCase() + s.state.slice(1) }))} onChange={(v) => { setState(v); setProgress(64); }} />
        <OptionSelect<'auto' | 'row' | 'stacked'> label="Layout" value={layout} options={[{ value: 'auto', label: 'Auto' }, { value: 'row', label: 'Row' }, { value: 'stacked', label: 'Stacked' }]} onChange={setLayout} />
        <Toggle label="Thumbnail" checked={thumb} onChange={setThumb} />
      </Card>
    </div>
  );
}

export function FileItemPage() {
  return (
    <>
      <PageHeader title="File item" intro={<>One file, its status and its actions. Mirrors the component set <FigmaLink node="1497:6683">Components / Forms → File item</FigmaLink>.</>} />

      <Section title="Playground" intro="Change the state and layout. Retry starts the upload again; Remove and Cancel take the file away.">
        <Playground />
      </Section>

      <Section title="When to use it" intro="In a list, one item per file.">
        <Notes items={[
          <>Offer <strong className="type-heading-group">Retry</strong> only when trying again can work (network, time-out, server), not for a wrong type, size or a damaged file.</>,
          <>For a read-only list of attachments, pass only <code>onDownload</code>.</>,
          <>Say what happened and what to do in the error message: “This file is larger than 25 MB. Choose a smaller one.” Limits shown here are examples.</>,
        ]} />
      </Section>

      <Section title="States" intro="Five states. Each has an icon and words.">
        <List testId="file-item-states">
          {STATES.map((s) => (
            <FileItem key={s.state} name={s.name} state={s.state} detail={s.detail} progress={s.progress} kind={s.kind} {...handlers} />
          ))}
        </List>
      </Section>

      <Section title="Stacked layout and warnings" intro="Used automatically when the item is narrower than 480 px. The name wraps in full and text actions become buttons.">
        <div className="max-w-80">
          <List testId="file-item-stacked">
            {[
              <FileItem key="w" layout="stacked" name={LONG} state="uploaded" detail="Uploaded · 2.4 MB" warning="Another file has this name. Check you need both." onReplace={noop} onDownload={noop} onRemove={noop} />,
              <FileItem key="f" layout="stacked" name="Packing_List_TO-10482.pdf" state="failed" detail="Upload interrupted. Check your connection and try again." onRetry={noop} onRemove={noop} />,
              <FileItem key="t" layout="stacked" name="Warehouse_Inspection_01.jpg" state="uploaded" detail="Uploaded · 4.8 MB" kind="image" thumbnailSrc={thumbnail} onDownload={noop} />,
            ]}
          </List>
        </div>
      </Section>

      <Section title="Properties and specifications" intro="From the Figma component set. Token values are provisional.">
        <SpecTable
          head={['Property', 'Value']}
          rows={[
            ['name, state, detail', 'Required. Detail is the status line, or the error message when failed.'],
            ['warning', 'Shown under an uploaded file.'],
            ['progress', '0 to 100 while uploading; leave out when unknown.'],
            ['kind, thumbnailSrc', 'Document (default), spreadsheet or image; a 40 px preview replaces the icon.'],
            ['layout', 'Auto (default): Row from 480 px of its own width, Stacked below.'],
            ['Actions', 'onRemove, onCancel (uploading), onRetry (failed), onReplace and onDownload (uploaded). A button shows when its handler is given.'],
            ['text', 'Replaces the built-in English labels and accessible names.'],
            ['Spacing', 'space/3 sides and gap; density control padding and list item height.'],
            ['Long names', 'Row: cut in the middle, keeping the extension, with a tooltip. Stacked: wraps.'],
          ]}
        />
      </Section>

      <Section title="Tokens" intro="File item has no component tokens of its own. These are the semantic tokens it uses.">
        <TokenTable paths={['color.surface.default', 'color.text.primary', 'color.text.secondary', 'color.feedback.info.icon', 'color.feedback.success.icon', 'color.feedback.warning.icon', 'color.feedback.error.icon', 'color.feedback.error.text', 'space.3']} />
      </Section>

      <Section title="Usage">
        <Code>{`import { FileItem } from '@vcube/ui';

<FileItem name="Delivery_Note.pdf" state="uploading" detail="Uploading · 64% of 4.8 MB"
  progress={64} onCancel={cancel} />
<FileItem name="Delivery_Note.pdf" state="failed" detail="Upload interrupted. Try again."
  onRetry={retry} onRemove={remove} />`}</Code>
      </Section>

      <Section title="Keyboard and accessibility">
        <Notes items={[
          <>Tab reaches each action. Every action’s name includes the file name.</>,
          <>A name that is cut is also a tab stop, so keyboard users can see it in full. The full name is always read to screen readers.</>,
          <>A failed message is read with “Failed:” first.</>,
          <>After Retry, focus stays on the item. After Remove or Cancel, the list that owns the item moves focus to the next file.</>,
          <>The item does not announce changes. Use one polite live region for the whole list.</>,
          <>Not yet verified with a person: screen-reader output (VoiceOver, NVDA), forced colors, touch devices and 200% text size.</>,
        ]} />
      </Section>
    </>
  );
}
