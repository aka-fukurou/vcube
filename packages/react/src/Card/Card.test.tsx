import { createRef, type ReactNode } from 'react';
import axe from 'axe-core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardHeaderActions,
  CardTitle,
} from './index';

async function expectNoViolations(container: HTMLElement) {
  const results = await axe.run(container);
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

function Full({ children }: { children?: ReactNode }) {
  return (
    <Card data-testid="card">
      <Card.Header data-testid="header">
        <Card.Title>Title</Card.Title>
        <Card.Description>Description</Card.Description>
      </Card.Header>
      <Card.Body data-testid="body">Body</Card.Body>
      <Card.Footer data-testid="footer">Footer</Card.Footer>
      {children}
    </Card>
  );
}

describe('Card structures', () => {
  it('renders header + body + footer', () => {
    render(<Full />);
    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('body')).toBeInTheDocument();
    expect(screen.getByTestId('footer')).toBeInTheDocument();
  });

  it('renders header + body', () => {
    render(
      <Card data-testid="card">
        <Card.Header data-testid="header">
          <Card.Title>T</Card.Title>
        </Card.Header>
        <Card.Body data-testid="body">B</Card.Body>
      </Card>,
    );
    expect(screen.getByTestId('card').children).toHaveLength(2);
    expect(screen.queryByText('Footer')).not.toBeInTheDocument();
  });

  it('renders body + footer, with no header in the DOM or the accessibility tree', () => {
    render(
      <Card data-testid="card">
        <Card.Body>Body</Card.Body>
        <Card.Footer>Footer</Card.Footer>
      </Card>,
    );
    expect(screen.getByTestId('card').children).toHaveLength(2);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('renders body only, with no header or footer', () => {
    render(
      <Card data-testid="card">
        <Card.Body data-testid="body">42</Card.Body>
      </Card>,
    );
    const card = screen.getByTestId('card');
    expect(card.children).toHaveLength(1);
    expect(card.querySelector('[data-divider]')).toBeNull();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
  });

  it('is static: no role, tabIndex or aria by default', () => {
    render(<Full />);
    const card = screen.getByTestId('card');
    expect(card.tagName).toBe('DIV');
    expect(card).not.toHaveAttribute('role');
    expect(card).not.toHaveAttribute('tabindex');
    expect([...card.attributes].some((a) => a.name.startsWith('aria-'))).toBe(false);
  });
});

describe('Card dividers', () => {
  it('header divider defaults to off and can be turned on', () => {
    render(
      <>
        <Card.Header data-testid="off" />
        <Card.Header data-testid="on" divider />
      </>,
    );
    expect(screen.getByTestId('off')).toHaveAttribute('data-divider', 'false');
    expect(screen.getByTestId('on')).toHaveAttribute('data-divider', 'true');
  });

  it('footer divider defaults to on and can be turned off', () => {
    render(
      <>
        <Card.Footer data-testid="on" />
        <Card.Footer data-testid="off" divider={false} />
      </>,
    );
    expect(screen.getByTestId('on')).toHaveAttribute('data-divider', 'true');
    expect(screen.getByTestId('off')).toHaveAttribute('data-divider', 'false');
  });
});

describe('Card appearance and density', () => {
  it('defaults to outlined', () => {
    render(<Card data-testid="card" />);
    expect(screen.getByTestId('card')).toHaveAttribute('data-appearance', 'outlined');
  });

  it('sets elevated', () => {
    render(<Card data-testid="card" appearance="elevated" />);
    expect(screen.getByTestId('card')).toHaveAttribute('data-appearance', 'elevated');
  });

  it.each(['compact', 'comfortable', 'spacious'] as const)('sets density %s on the root', (d) => {
    render(<Card data-testid="card" density={d} />);
    expect(screen.getByTestId('card')).toHaveAttribute('data-vc-density', d);
  });

  it('omits data-vc-density when density is not given', () => {
    render(<Card data-testid="card" />);
    expect(screen.getByTestId('card')).not.toHaveAttribute('data-vc-density');
  });

  it.each(['div', 'article', 'section', 'li'] as const)('renders as %s', (as) => {
    render(
      as === 'li' ? (
        <ul>
          <Card as="li" data-testid="card" />
        </ul>
      ) : (
        <Card as={as} data-testid="card" />
      ),
    );
    expect(screen.getByTestId('card').tagName).toBe(as.toUpperCase());
  });
});

describe('Card.Title and Card.Description', () => {
  it('defaults to h3 / md', () => {
    render(<Card.Title>T</Card.Title>);
    const h = screen.getByRole('heading', { level: 3, name: 'T' });
    expect(h).toHaveAttribute('data-size', 'md');
  });

  it.each([1, 2, 3, 4, 5, 6] as const)('renders heading level %i', (level) => {
    render(<Card.Title as={`h${level}`}>T</Card.Title>);
    expect(screen.getByRole('heading', { level })).toBeInTheDocument();
  });

  it('supports size lg', () => {
    render(
      <Card.Title size="lg" as="h2">
        T
      </Card.Title>,
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute('data-size', 'lg');
  });

  it('renders the description as a paragraph', () => {
    render(<Card.Description>Pending approval</Card.Description>);
    expect(screen.getByText('Pending approval').tagName).toBe('P');
  });

  it('puts header actions after the title in DOM order, even if given first', () => {
    render(
      <Card.Header data-testid="header">
        <Card.HeaderActions data-testid="actions">
          <button type="button">Edit</button>
        </Card.HeaderActions>
        <Card.Title>T</Card.Title>
        <Card.Description>D</Card.Description>
      </Card.Header>,
    );
    const header = screen.getByTestId('header');
    const title = screen.getByRole('heading');
    const actions = screen.getByTestId('actions');
    expect(header.children).toHaveLength(2);
    expect(header.children[0]).toContainElement(title);
    expect(header.children[0]).toContainElement(screen.getByText('D'));
    expect(header.children[1]).toBe(actions);
    expect(title.compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('omits the text column when the header has only actions', () => {
    render(
      <Card.Header data-testid="header">
        <Card.HeaderActions>x</Card.HeaderActions>
      </Card.Header>,
    );
    expect(screen.getByTestId('header').children).toHaveLength(1);
  });
});

describe('aria-labelledby auto-wiring', () => {
  const body = (
    <>
      <Card.Header>
        <Card.Title>Purchase Order</Card.Title>
      </Card.Header>
      <Card.Body>x</Card.Body>
    </>
  );

  it.each(['article', 'section'] as const)('wires %s to the title', (as) => {
    render(
      <Card as={as} data-testid="card">
        {body}
      </Card>,
    );
    const title = screen.getByRole('heading');
    expect(title.id).not.toBe('');
    expect(screen.getByTestId('card')).toHaveAttribute('aria-labelledby', title.id);
  });

  it('exposes the labelled region by name', () => {
    render(<Card as="section">{body}</Card>);
    expect(screen.getByRole('region', { name: 'Purchase Order' })).toBeInTheDocument();
  });

  it('does not wire a div', () => {
    render(<Card data-testid="card">{body}</Card>);
    expect(screen.getByTestId('card')).not.toHaveAttribute('aria-labelledby');
  });

  it('does not wire an li', () => {
    render(
      <ul>
        <Card as="li" data-testid="card">
          {body}
        </Card>
      </ul>,
    );
    expect(screen.getByTestId('card')).not.toHaveAttribute('aria-labelledby');
  });

  it('does not set aria-labelledby when there is no title', () => {
    render(
      <Card as="article" data-testid="card">
        <Card.Body>x</Card.Body>
      </Card>,
    );
    expect(screen.getByTestId('card')).not.toHaveAttribute('aria-labelledby');
  });

  it('respects a consumer-supplied aria-label', () => {
    render(
      <Card as="article" aria-label="Custom" data-testid="card">
        {body}
      </Card>,
    );
    const card = screen.getByTestId('card');
    expect(card).toHaveAttribute('aria-label', 'Custom');
    expect(card).not.toHaveAttribute('aria-labelledby');
  });

  it('respects a consumer-supplied aria-labelledby', () => {
    render(
      <>
        <span id="external">External</span>
        <Card as="section" aria-labelledby="external" data-testid="card">
          {body}
        </Card>
      </>,
    );
    expect(screen.getByTestId('card')).toHaveAttribute('aria-labelledby', 'external');
  });

  it('uses a consumer-supplied title id', () => {
    render(
      <Card as="article" data-testid="card">
        <Card.Title id="my-title">T</Card.Title>
      </Card>,
    );
    expect(screen.getByRole('heading')).toHaveAttribute('id', 'my-title');
    expect(screen.getByTestId('card')).toHaveAttribute('aria-labelledby', 'my-title');
  });

  it('removes the label when the title unmounts', () => {
    const { rerender } = render(
      <Card as="article" data-testid="card">
        <Card.Title>T</Card.Title>
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveAttribute('aria-labelledby');
    rerender(<Card as="article" data-testid="card" />);
    expect(screen.getByTestId('card')).not.toHaveAttribute('aria-labelledby');
  });
});

describe('refs, className and attributes', () => {
  it('forwards refs to every part', () => {
    const refs = {
      card: createRef<HTMLElement>(),
      header: createRef<HTMLDivElement>(),
      title: createRef<HTMLHeadingElement>(),
      description: createRef<HTMLParagraphElement>(),
      actions: createRef<HTMLDivElement>(),
      body: createRef<HTMLDivElement>(),
      footer: createRef<HTMLDivElement>(),
    };
    render(
      <Card ref={refs.card} as="article">
        <Card.Header ref={refs.header}>
          <Card.Title ref={refs.title}>T</Card.Title>
          <Card.Description ref={refs.description}>D</Card.Description>
          <Card.HeaderActions ref={refs.actions}>A</Card.HeaderActions>
        </Card.Header>
        <Card.Body ref={refs.body}>B</Card.Body>
        <Card.Footer ref={refs.footer}>F</Card.Footer>
      </Card>,
    );
    expect(refs.card.current?.tagName).toBe('ARTICLE');
    expect(refs.header.current).toBe(screen.getByText('T').closest('[data-divider]'));
    expect(refs.title.current).toBe(screen.getByRole('heading'));
    expect(refs.description.current).toBe(screen.getByText('D'));
    expect(refs.actions.current).toBe(screen.getByText('A'));
    expect(refs.body.current).toBe(screen.getByText('B'));
    expect(refs.footer.current).toBe(screen.getByText('F'));
  });

  it('merges className, keeps the base class, and passes style and attributes through', () => {
    render(
      <Card
        className="extra"
        style={{ opacity: 0.5 }}
        id="c"
        data-testid="card"
        data-custom="yes"
        title="tip"
      >
        <Card.Header className="h-extra" data-testid="header" id="hh" />
        <Card.Body className="b-extra" data-testid="body" style={{ opacity: 0.4 }} />
        <Card.Footer className="f-extra" data-testid="footer" lang="en" />
      </Card>,
    );
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('extra', 'root');
    expect(card).toHaveStyle({ opacity: '0.5' });
    expect(card).toHaveAttribute('id', 'c');
    expect(card).toHaveAttribute('data-custom', 'yes');
    expect(card).toHaveAttribute('title', 'tip');
    expect(screen.getByTestId('header')).toHaveClass('h-extra', 'header');
    expect(screen.getByTestId('header')).toHaveAttribute('id', 'hh');
    expect(screen.getByTestId('body')).toHaveClass('b-extra', 'body');
    expect(screen.getByTestId('body')).toHaveStyle({ opacity: '0.4' });
    expect(screen.getByTestId('footer')).toHaveClass('f-extra', 'footer');
    expect(screen.getByTestId('footer')).toHaveAttribute('lang', 'en');
  });

  it('exposes the parts both as named exports and as static members', () => {
    expect(Card.Header).toBe(CardHeader);
    expect(Card.Title).toBe(CardTitle);
    expect(Card.Description).toBe(CardDescription);
    expect(Card.HeaderActions).toBe(CardHeaderActions);
    expect(Card.Body).toBe(CardBody);
    expect(Card.Footer).toBe(CardFooter);
  });

  it('sets displayName on every part', () => {
    expect(Card.displayName).toBe('Card');
    for (const part of [
      Card.Header,
      Card.Title,
      Card.Description,
      Card.HeaderActions,
      Card.Body,
      Card.Footer,
    ]) {
      expect(part.displayName).toMatch(/^Card\./);
    }
  });
});

describe('arbitrary content and keyboard order', () => {
  it('renders form fields, tables and nested controls in Body and Footer', () => {
    render(
      <Card>
        <Card.Body>
          <label>
            Name <input defaultValue="Ada" />
          </label>
          <table>
            <caption>Lines</caption>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Qty</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Widget</td>
                <td>2</td>
              </tr>
            </tbody>
          </table>
        </Card.Body>
        <Card.Footer>
          <button type="button">Cancel</button>
          <button type="submit">Save</button>
        </Card.Footer>
      </Card>,
    );
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Ada');
    expect(screen.getByRole('table', { name: 'Lines' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('has no tab stop on the card; focus follows DOM order: header actions, body, footer', async () => {
    const user = userEvent.setup();
    render(
      <Card as="article" data-testid="card">
        <Card.Header>
          <Card.Title>T</Card.Title>
          <Card.HeaderActions>
            <button type="button">Edit</button>
          </Card.HeaderActions>
        </Card.Header>
        <Card.Body>
          <input aria-label="Field" />
          <a href="#x">Link</a>
        </Card.Body>
        <Card.Footer>
          <button type="button">Cancel</button>
          <button type="button">Save</button>
        </Card.Footer>
      </Card>,
    );
    const order = ['Edit', 'Field', 'Link', 'Cancel', 'Save'];
    const seen: string[] = [];
    for (let i = 0; i < order.length; i++) {
      await user.tab();
      const el = document.activeElement as HTMLElement;
      expect(el).not.toBe(screen.getByTestId('card'));
      seen.push(el.getAttribute('aria-label') ?? el.textContent ?? '');
    }
    expect(seen).toEqual(order);
  });
});

describe('accessibility (axe-core)', () => {
  it('purchase order card has no violations', async () => {
    const { container } = render(
      <Card as="article" appearance="elevated" density="comfortable">
        <Card.Header divider>
          <Card.Title as="h2" size="lg">
            Purchase Order PO-1042
          </Card.Title>
          <Card.Description>Pending approval</Card.Description>
          <Card.HeaderActions>
            <button type="button">Edit</button>
            <button type="button" aria-label="More actions">
              ...
            </button>
          </Card.HeaderActions>
        </Card.Header>
        <Card.Body>
          <p>Supplier: Acme Ltd</p>
          <table>
            <caption>Order lines</caption>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Qty</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Widget</td>
                <td>2</td>
              </tr>
            </tbody>
          </table>
        </Card.Body>
        <Card.Footer>
          <button type="button">Reject</button>
          <button type="button">Approve</button>
        </Card.Footer>
      </Card>,
    );
    await expectNoViolations(container);
  });

  it('KPI body-only card has no violations', async () => {
    const { container } = render(
      <Card>
        <Card.Body>
          <span>Open orders</span>
          <strong>128</strong>
        </Card.Body>
      </Card>,
    );
    await expectNoViolations(container);
  });

  it('auth card with a form has no violations', async () => {
    const { container } = render(
      <Card as="section">
        <Card.Header>
          <Card.Title as="h1" size="lg">
            Sign in
          </Card.Title>
          <Card.Description>Use your work account</Card.Description>
        </Card.Header>
        <form>
          <Card.Body>
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" />
            <label htmlFor="pw">Password</label>
            <input id="pw" type="password" autoComplete="current-password" />
          </Card.Body>
          <Card.Footer divider={false}>
            <button type="submit">Sign in</button>
          </Card.Footer>
        </form>
      </Card>,
    );
    await expectNoViolations(container);
  });
});
