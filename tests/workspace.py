"""Run with Python Playwright and Chrome. Uses an isolated, offline profile."""
from pathlib import Path

from playwright.sync_api import sync_playwright


def check_workspace(page):
    page.set_default_timeout(15000)
    page.goto((Path(__file__).resolve().parents[1] / "index.html").as_uri())
    page.locator('[data-act="coding"]:visible').first.click()
    page.locator('[data-act="begin-exam"]').click()
    editor = page.locator("#cpp-source")
    initial = editor.bounding_box()
    assert initial["height"] > 500
    editor.fill("#include <iostream>\nint main(){\n" + "// test\n" * 74 + "exit();\n}")
    page.locator('[data-act="code-end"]').click()
    page.locator('[data-act="run-all"]').click()
    page.wait_for_selector(".cpp-debug", timeout=60000)
    assert editor.bounding_box()["height"] > 320
    page.wait_for_function("""() => {
        const e = document.querySelector('#cpp-source');
        const gutter = document.querySelector('#lines');
        return e.offsetHeight === e.parentElement.clientHeight &&
            Math.abs(e.scrollTop - gutter.scrollTop) < 2 &&
            e.scrollTop + e.clientHeight >= e.scrollHeight - 1;
    }""")
    page.locator('[data-act="debug-line:77"]').click()
    assert editor.evaluate("e=>e.value.slice(e.selectionStart,e.selectionEnd)") == "exit();"
    page.locator(".focus-toggle").click()
    assert editor.bounding_box()["width"] > initial["width"]
    assert page.locator(".test-drawer").is_hidden()
    page.locator(".focus-toggle").click()
    assert page.locator(".cpp-debug").is_visible()
    page.locator('[aria-controls="test-results"]').click()
    assert editor.bounding_box()["height"] == initial["height"]
    page.locator(".pane-divider").press("ArrowLeft")
    assert editor.bounding_box()["width"] > initial["width"]
    page.set_viewport_size({"width": 375, "height": 812})
    page.locator('.mobile-panes [aria-controls="cpp-source"]').click()
    page.locator('[aria-controls="custom-case"]').click()
    page.locator('[data-field="stdin"]').fill("150")
    page.locator('.mobile-panes [aria-controls="problem-pane"]').click()
    assert page.locator('[data-act="submit-exam"]').is_visible()
    page.reload()
    page.locator('.mobile-panes [aria-controls="cpp-source"]').click()
    page.locator('[aria-controls="custom-case"]').click()
    assert page.locator('[data-field="stdin"]').input_value() == "150"
    assert "exit();" in editor.input_value()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        errors = []
        page = browser.new_page(viewport={"width": 1366, "height": 768})
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        check_workspace(page)
        assert not errors, errors
        browser.close()
        print("Desktop, mobile, compile diagnostics and scrolling checks passed.")
