import { useState } from 'react';
import { Button, TextField } from '@vcube/ui';
import { Card, Code, ContrastTable, FigmaLink, MaskIcon, Notes, PageHeader, Section, Segmented, TokenTable, Toggle } from '../components';
import starIcon from '../assets/star.svg';
import copyIcon from '../assets/content-copy.svg';

const Star = () => <MaskIcon src={starIcon} width={16.6667} height={15.8333} />;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function TextFieldPage() {
  const [size, setSize] = useState<'small' | 'medium'>('medium');
  const [label, setLabel] = useState('Email address');
  const [value, setValue] = useState('');
  const [required, setRequired] = useState(false);
  const [helper, setHelper] = useState(true);
  const [error, setError] = useState(false);
  const [lead, setLead] = useState(false);
  const [trail, setTrail] = useState(false);
  const [action, setAction] = useState(false);
  const [hideLabel, setHideLabel] = useState(false);
  const [disabled, setDisabled] = useState(false);

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [saved, setSaved] = useState('');

  return (
    <>
      <PageHeader title="Text Field" intro={<>A single-line text input with a label, optional icons, a Clear button, helper text and an error message. Mirrors <FigmaLink node="65:167">Component / Forms → Text Field</FigmaLink> and uses the exported React component <code>TextField</code> from <code>@vcube/ui</code>.</>} />
      <Section title="Try it" intro="Type to see Clear appear (only with a value, while the field or Clear has focus). Tab order is the input, Clear, then the trailing action. The decorative trailing icon gives its slot to Clear; the functional action never does.">
        <div className="grid gap-6 @min-[56rem]:grid-cols-[minmax(0,1fr)_20rem] [&>*]:min-w-0">
          <Card className="flex min-h-48 flex-col justify-center">
            <TextField
              label={label}
              hideLabel={hideLabel}
              size={size}
              required={required}
              disabled={disabled}
              placeholder="name@example.com"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              helperText={helper ? 'We use it only for transfer notices.' : undefined}
              error={error ? 'Enter a complete email address, like name@example.com.' : undefined}
              leadingIcon={lead ? <Star /> : undefined}
              trailingIcon={trail ? <Star /> : undefined}
              trailingAction={action ? <button type="button" aria-label="Scan email from a document" className="inline-flex size-6 items-center justify-center rounded-small text-link focus-visible:focus-ring" onClick={() => setValue('scanned@example.com')}><MaskIcon src={copyIcon} width={15.8333} height={18.3333} className="scale-75" /></button> : undefined}
              data-testid="tf-demo"
            />
          </Card>
          <Card className="flex flex-col gap-3">
            <Segmented label="Size" value={size} options={[{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }]} onChange={setSize} labelAlways />
            <label className="flex flex-col gap-1"><span className="type-label-control">Label</span><input value={label} onChange={(e) => setLabel(e.target.value)} className="h-9 rounded-control border border-default bg-surface px-3 type-body-compact text-primary focus-visible:focus-ring" /></label>
            <Toggle label="Required" checked={required} onChange={setRequired} />
            <Toggle label="Helper text" checked={helper} onChange={setHelper} />
            <Toggle label="Error" checked={error} onChange={setError} />
            <Toggle label="Leading icon" checked={lead} onChange={setLead} />
            <Toggle label="Trailing icon (decorative)" checked={trail} onChange={setTrail} />
            <Toggle label="Trailing action (functional)" checked={action} onChange={setAction} />
            <Toggle label="Hide the visible label" checked={hideLabel} onChange={setHideLabel} />
            <Toggle label="Disabled" checked={disabled} onChange={setDisabled} />
          </Card>
        </div>
      </Section>
      <Section title="Validation example" intro="Validation runs when you leave the field. The error appears with an icon and a written correction in a live region (focus does not move) and clears as soon as the value is valid.">
        <Card className="flex max-w-[24rem] flex-col gap-4">
          <TextField
            label="Email address"
            type="email"
            required
            autoComplete="email"
            value={email}
            helperText="We use it only for transfer notices."
            error={emailError}
            onChange={(e) => { setEmail(e.target.value); if (emailError && EMAIL.test(e.target.value)) setEmailError(undefined); }}
            onBlur={() => setEmailError(email && !EMAIL.test(email) ? 'Enter a complete email address, like name@example.com.' : undefined)}
            data-testid="tf-email"
          />
          <Button onClick={() => { if (!EMAIL.test(email)) { setEmailError('Enter a complete email address, like name@example.com.'); setSaved(''); } else setSaved(`Saved ${email}`); }}>Save</Button>
          <p className="type-meta-default text-secondary" role="status">{saved}</p>
        </Card>
      </Section>
      <Section title="Sizes and states" intro="Small is a 40px input and medium 48px; the label and messages sit outside the input height. Hover, press and Tab to see hover, editing and the keyboard ring.">
        <div className="grid gap-4 @min-[48rem]:grid-cols-2 [&>*]:min-w-0">
          <Card className="flex flex-col gap-4"><TextField label="Medium" size="medium" placeholder="Placeholder" helperText="Helper text" /><TextField label="Small" size="small" placeholder="Placeholder" helperText="Helper text" /></Card>
          <Card className="flex flex-col gap-4"><TextField label="Filled" defaultValue="Value" /><TextField label="Error" defaultValue="Value" error="Error message" /><TextField label="Disabled" placeholder="Placeholder" disabled helperText="Helper text" /></Card>
        </div>
      </Section>
      <Section title="Contrast" intro="Measured for the active theme. Text needs 4.5:1 (WCAG 1.4.3); the field boundary, icons and focus indicators 3:1 (1.4.11, 2.4.7). Disabled is exempt.">
        <ContrastTable testId="tf-contrast" pairs={[
          ['Value text on the field', 'color.text.primary', 'text-field.background.default', 4.5, '1.4.3'],
          ['Placeholder on the field', 'text-field.text.placeholder', 'text-field.background.default', 4.5, '1.4.3'],
          ['Helper text on a surface', 'text-field.text.helper', 'color.surface.default', 4.5, '1.4.3'],
          ['Error text on a surface', 'color.feedback.error.text', 'color.surface.default', 4.5, '1.4.3'],
          ['Field border', 'text-field.border.default', 'text-field.background.default', 3, '1.4.11'],
          ['Field border (hover)', 'text-field.border.hover', 'text-field.background.default', 3, '1.4.11'],
          ['Field border (editing)', 'text-field.border.active', 'text-field.background.default', 3, '1.4.11'],
          ['Field border (error)', 'text-field.border.error', 'text-field.background.default', 3, '1.4.11'],
          ['Icons and Clear on the field', 'text-field.icon.default', 'text-field.background.default', 3, '1.4.11'],
          ['Error icon on a surface', 'color.feedback.error.icon', 'color.surface.default', 3, '1.4.11'],
          ['Focus ring on a surface', 'button.focus.ring', 'color.surface.default', 3, '2.4.7 / 1.4.11'],
        ]} />
      </Section>
      <Section title="Tokens"><TokenTable paths={['text-field.background.default', 'text-field.border.default', 'text-field.border.hover', 'text-field.border.active', 'text-field.border.error', 'text-field.text.placeholder', 'text-field.text.helper', 'text-field.icon.default', 'text-field.background.disabled', 'text-field.border.disabled', 'text-field.text.disabled', 'text-field.size.medium.height', 'text-field.size.small.height']} /></Section>
      <Section title="Usage">
        <Code>{`import { TextField } from '@vcube/ui';

<TextField
  label="Email address" type="email" required autoComplete="email"
  value={email} onChange={(e) => setEmail(e.target.value)}
  helperText="We use it only for transfer notices."
  error={invalid ? 'Enter a complete email address, like name@example.com.' : undefined}
/>

// label is required: it is the accessible name (hideLabel keeps it for assistive technology only).
// Clear is "Clear <label>" (clearLabel to override), shown with a value while focus is in the field.
// trailingAction is a functional slot (a scan button); trailingIcon is decorative and yields to Clear.`}</Code>
      </Section>
      <Section title="Keyboard and accessibility">
        <Notes items={[
          'A <label for> and a native <input>: the visible label is the accessible name. Placeholder is a hint only, never the name or the only instruction.',
          'required sets the attribute; the asterisk is aria-hidden, so the form needs a "* Required" legend. With the label hidden, required still comes from the attribute.',
          'Invalid fields set aria-invalid, with an icon and written correction in a live region; helper and error ids are in aria-describedby, error first. Announce new errors that way, not by moving focus.',
          'Tab and Shift+Tab move focus; typing edits. The keyboard ring is an outline on :focus-visible (2px, 2px offset); editing uses :focus and thickens the border. Disabled uses the disabled attribute.',
          'Clear is a real <button type="button"> named "Clear <label>". Enter or Space empties only this field and returns focus to the input. It has its own focus ring. Tab order is input, Clear, trailing action.',
          'Still to check by a person: screen readers, forced-colors mode, 400% zoom and text-spacing overrides.',
        ]} />
      </Section>
    </>
  );
}
