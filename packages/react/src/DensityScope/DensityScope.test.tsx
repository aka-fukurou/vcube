import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card } from '../Card';
import { DensityScope } from './DensityScope';

describe('DensityScope', () => {
  it('renders a div with data-vc-density', () => {
    render(
      <DensityScope density="compact" data-testid="scope">
        content
      </DensityScope>,
    );
    const scope = screen.getByTestId('scope');
    expect(scope.tagName).toBe('DIV');
    expect(scope).toHaveAttribute('data-vc-density', 'compact');
    expect(scope).toHaveTextContent('content');
  });

  it.each(['compact', 'comfortable', 'spacious'] as const)('supports density %s', (density) => {
    render(<DensityScope density={density} data-testid="scope" />);
    expect(screen.getByTestId('scope')).toHaveAttribute('data-vc-density', density);
  });

  it('supports the `as` prop', () => {
    render(<DensityScope density="spacious" as="section" data-testid="scope" />);
    expect(screen.getByTestId('scope').tagName).toBe('SECTION');
  });

  it('forwards ref, className and native attributes', () => {
    const ref = createRef<HTMLElement>();
    render(
      <DensityScope
        density="comfortable"
        ref={ref}
        className="custom"
        id="scope"
        data-testid="scope"
        style={{ opacity: 0.5 }}
      />,
    );
    const scope = screen.getByTestId('scope');
    expect(ref.current).toBe(scope);
    expect(scope).toHaveClass('custom');
    expect(scope).toHaveAttribute('id', 'scope');
    expect(scope).toHaveStyle({ opacity: '0.5' });
  });

  it('wraps cards without touching them', () => {
    render(
      <DensityScope density="compact">
        <Card data-testid="card">
          <Card.Body>x</Card.Body>
        </Card>
      </DensityScope>,
    );
    expect(screen.getByTestId('card')).not.toHaveAttribute('data-vc-density');
  });

  it('has a displayName', () => {
    expect(DensityScope.displayName).toBe('DensityScope');
  });
});
