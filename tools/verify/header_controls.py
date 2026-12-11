"""The DSM header chooses Brand, Appearance and Density with the library's Select (native popup)."""

_FIELD = {'VCube': 'brand', 'Custom': 'brand', 'Light': 'appearance', 'Dark': 'appearance',
          'Compact': 'density', 'Comfortable': 'density', 'Spacious': 'density'}


def choose(page, label):
    """Pick an option by its label in whichever header Select owns it, e.g. choose(page, 'Dark')."""
    sel = page.locator(f'header select[name="{_FIELD[label]}"]')
    sel.click()  # a real pointer press, so an open popover sees an outside click, as it does for a reader
    sel.select_option(label=label)
    page.wait_for_timeout(120)
