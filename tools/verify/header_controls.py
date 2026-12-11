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


def pick(page, option, group=None, scope='main'):
    """Choose a demo setting in the page's option Select, e.g. pick(page, 'Large', 'Title size').

    The first native select in `scope` that offers `option` (and, when given, is labelled `group`) is used.
    """
    sels = page.locator(f'{scope} select')
    for i in range(sels.count()):
        s = sels.nth(i)
        info = s.evaluate("(e) => [e.labels[0] ? e.labels[0].textContent.trim() : '', [...e.options].map(o => o.textContent.trim())]")
        if (group is None or info[0] == group) and option in info[1]:
            s.select_option(label=option)
            page.wait_for_timeout(120)
            return
    raise AssertionError(f'no option "{option}"' + (f' in a select labelled "{group}"' if group else '') + f' under {scope}')
