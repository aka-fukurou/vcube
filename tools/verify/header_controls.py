"""The DSM top bar chooses Brand and Appearance with the library's Select (native popup).

Density is not a top-bar control. The reader's density preference is the stored value `vcube-dsm-density`
(Comfortable when absent); tests set it the way a returning reader's stored preference arrives: in storage,
then a reload. Density & Responsive has its own preview controls for everything else.
"""

_FIELD = {'VCube': 'brand', 'Custom': 'brand', 'Light': 'appearance', 'Dark': 'appearance'}
_DENSITY = {'Compact': 'compact', 'Comfortable': 'comfortable', 'Spacious': 'spacious'}


def choose(page, label):
    """Pick a Brand or Appearance option by its label, e.g. choose(page, 'Dark'). A density label sets the stored preference and reloads."""
    if label in _DENSITY:
        page.evaluate("(d) => localStorage.setItem('vcube-dsm-density', d)", _DENSITY[label])
        page.reload()
        page.wait_for_load_state('networkidle')
        page.wait_for_timeout(300)
        return
    sel = page.locator(f'header select[name="{_FIELD[label]}"]')
    sel.click()  # a real pointer press, so an open popover sees an outside click, as it does for a reader
    sel.select_option(label=label)
    page.wait_for_timeout(120)
