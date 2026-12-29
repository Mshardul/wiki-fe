"""Interview Problems: screens fit at every size, snap and take keys, and Back keeps the entry view."""

import re

import pytest
from playwright.sync_api import expect

SIZES = [(320, 568), (390, 664), (844, 390), (1280, 620)]
SLUGS = ["daily-temperatures", "stock-span", "edit-distance"]

# Elements whose content must never spill out of their box.
OVERFLOW_JS = """
(screen) => {
  const out = [];
  if (screen.scrollHeight > screen.clientHeight + 1) out.push("screen");
  const boxes = ".iv-main, .iv-ask, .iv-chart, .iv-stack-body, .iv-table, .iv-choices, .iv-loop, .iv-caption, .iv-flash";
  for (const node of screen.querySelectorAll(boxes))
    if (node.scrollHeight > node.clientHeight + 2 || node.scrollWidth > node.clientWidth + 2)
      out.push(node.className);
  const bottom = screen.getBoundingClientRect().bottom + 1;
  for (const node of screen.querySelectorAll(".iv-btn, .iv-card"))
    if (node.getClientRects().length && node.getBoundingClientRect().bottom > bottom) out.push(`below: ${node.className}`);
  return out;
}
"""


@pytest.mark.parametrize("width,height", SIZES)
@pytest.mark.parametrize("slug", SLUGS)
def test_every_screen_and_step_fits(page, base_url, slug, width, height):
    """no screen or solution step overflows at the supported sizes."""
    page.set_viewport_size({"width": width, "height": height})
    page.goto(f"{base_url}/interview/{slug}/")
    screens = page.locator(".iv-screen")
    expect(screens).to_have_count(3)
    for i in (0, 2):
        screens.nth(i).scroll_into_view_if_needed()
        assert screens.nth(i).evaluate(OVERFLOW_JS) == []
    solve = screens.nth(1)
    solve.scroll_into_view_if_needed()
    ticks = solve.get_by_role("button", name=re.compile(r"^Step "))
    expect(ticks.first).to_be_visible()
    for i in range(ticks.count()):
        ticks.nth(i).click()
        assert solve.evaluate(OVERFLOW_JS) == [], f"step {i + 1}"


def test_screens_snap_and_arrows_act_on_the_screen_in_view(page, base_url):
    """scrolling snaps to the solution, where arrow keys step it and write the URL."""
    page.goto(f"{base_url}/interview/daily-temperatures/")
    solve = page.get_by_role("region", name="Solution")
    solve.scroll_into_view_if_needed()
    expect(solve).to_be_in_viewport(ratio=0.99)
    caption = solve.locator(".iv-caption span")
    expect(caption).to_have_text("73° arrives")
    page.keyboard.press("ArrowRight")
    expect(caption).to_have_text("73° waits")
    expect(page).to_have_url(re.compile(r"\?step=1$"))


def test_back_returns_to_the_same_open_tile(page, base_url):
    """entry view and open tile survive a visit to a question."""
    page.goto(f"{base_url}/interview/")
    tile = page.get_by_role("button", name=re.compile(r"^Monotonic stack"))
    tile.click()
    page.get_by_role("link", name="Daily Temperatures").click()
    expect(page).to_have_url(re.compile(r"/interview/daily-temperatures/"))
    page.get_by_role("link", name="All problems").first.click()
    expect(tile).to_have_attribute("aria-expanded", "true")
