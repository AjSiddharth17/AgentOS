import os
from urllib.parse import urlparse
from playwright.async_api import async_playwright
from app.planner import AgentPlan

# Module-level state so the browser stays open across API calls
_playwright = None
_context = None


async def get_browser_context():
    global _playwright, _context

    # Check if the browser window is still open and alive
    is_alive = False
    if _context is not None:
        try:
            is_alive = len(_context.pages) > 0
        except Exception:
            _context = None

    if not is_alive:
        if _playwright is None:
            _playwright = await async_playwright().start()

        profile_dir = os.path.abspath("./chrome_profile")
        _context = await _playwright.chromium.launch_persistent_context(
            user_data_dir=profile_dir,
            headless=False,
            no_viewport=True,
            args=[
                "--start-maximized",
                "--disable-blink-features=AutomationControlled",
            ],
            ignore_default_args=["--enable-automation"],
        )

    return _context


async def execute_plan(plan: AgentPlan):
    results = []

    try:
        context = await get_browser_context()
        page = context.pages[0] if context.pages else await context.new_page()

        # Bring the browser window to the front so it's visible
        await page.bring_to_front()

        for step in plan.steps:
            print(f"Executing step {step.step_number}: {step.description}")

            result = {
                "step_number": step.step_number,
                "action": step.action,
                "description": step.description,
                "status": "success",
                "output": "",
            }

            try:
                if step.action == "open_url":
                    url = (
                        step.target
                        if step.target.startswith(("http://", "https://"))
                        else step.value
                    )
                    parsed = urlparse(url or "")

                    if parsed.scheme not in ("http", "https") or not parsed.netloc:
                        raise ValueError(f"Invalid website URL: '{url}'")

                    await page.goto(
                        url,
                        wait_until="domcontentloaded",
                        timeout=30000,
                    )
                    await page.bring_to_front()
                    result["output"] = await page.title()

                elif step.action == "type":
                    # Prefer visible matches of the target selector first
                    locator = page.locator(step.target).locator("visible=true").first
                    try:
                        await locator.wait_for(state="visible", timeout=5000)
                    except Exception:
                        # Resilient fallback for WhatsApp Web & chat/search apps:
                        # Covers both <input> search bars and contenteditable boxes
                        textboxes = page.locator(
                            '[role="textbox"]:visible, input:visible, textarea:visible'
                        )
                        count = await textboxes.count()
                        if count == 0:
                            page_title = await page.title()
                            raise RuntimeError(
                                f"No visible text input found on '{page_title}' for target '{step.target}'."
                            )
                        # On WhatsApp Web: first textbox is the left search bar, last textbox is the active chat composer
                        is_message_box = (
                            "10" in step.target
                            or "message" in step.description.lower()
                        )
                        locator = textboxes.last if is_message_box else textboxes.first

                    is_editable = await locator.get_attribute("contenteditable")
                    if is_editable is not None:
                        await locator.click()
                        await page.keyboard.type(step.value, delay=30)
                    else:
                        await locator.fill(step.value, timeout=10000)

                    result["output"] = f"Typed '{step.value}' into {step.target}"

                elif step.action == "click":
                    if "btnK" in step.target:
                        await page.keyboard.press("Enter")
                    else:
                        locator = (
                            page.locator(step.target).locator("visible=true").first
                        )
                        await locator.click(timeout=10000)
                    await page.wait_for_load_state("domcontentloaded")
                    result["output"] = f"Clicked {step.target}"

                elif step.action == "press_key":
                    key = step.value or "Enter"
                    await page.keyboard.press(key)
                    await page.wait_for_load_state("domcontentloaded")
                    result["output"] = f"Pressed '{key}'"

                elif step.action == "wait":
                    seconds = float(step.value) if step.value else 2.0
                    await page.wait_for_timeout(int(seconds * 1000))
                    result["output"] = f"Wait completed ({seconds}s)"

                elif step.action == "scroll":
                    delta = -600 if step.value == "up" else 600
                    await page.evaluate(f"window.scrollBy(0, {delta})")
                    result["output"] = "Page scrolled"

                elif step.action == "extract_text":
                    selector = step.target.strip() if step.target else "body"
                    locator = page.locator(selector).first
                    if await locator.count() == 0:
                        locator = page.locator("body")

                    text = await locator.inner_text(timeout=10000)
                    result["output"] = text[:5000]

                else:
                    raise ValueError(f"Unsupported action: {step.action}")

                print("Step completed successfully")

            except Exception as error:
                result["status"] = "failed"
                result["output"] = f"{type(error).__name__}: {error}"
                results.append(result)
                break

            results.append(result)

    except Exception as launch_error:
        raise RuntimeError(
            f"Browser execution failed ({type(launch_error).__name__}: {launch_error})"
        ) from launch_error

    return results