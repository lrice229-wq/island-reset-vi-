"""Run against the local preview using Python Playwright. No messages leave the browser."""
import os
import sys
from urllib.parse import unquote
from playwright.sync_api import sync_playwright, expect

url = os.getenv("SITE_URL", "http://127.0.0.1:4173/")
axe = os.getenv("AXE_JS")


def exercise(browser, engine):
    page = browser.new_page(viewport={"width": 1366, "height": 850}, reduced_motion="reduce")
    page.set_default_timeout(4500)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.add_init_script("window.open=(link)=>{window.draft=link}")
    page.goto(url)
    loc = page.locator
    click = page.click
    page.evaluate("document.fonts.ready")
    expect(loc("html")).to_have_attribute("lang", "en")
    for lang in ("en", "es"):
        click(f'[data-lang="{lang}"]')
        expect(loc("html")).to_have_attribute("lang", lang)
        assert page.title().startswith("Vacation" if lang == "en" else "Limpieza")
        assert loc("a[href='tel:+13404739222']").count() >= 2
        assert loc("a[href='mailto:islandresetvi@gmail.com']").count() == 2
        assert loc("#booking button[value=email]").is_enabled()
        assert loc(".sticky a[href='sms:+13404739222']").count() == 1
        assert loc(".hero a[href='https://wa.me/13404739222']").count() == 1
        assert page.evaluate("Array.from(document.links).every(a=>!a.hash||document.querySelector(a.hash))")
        for width in [1440,1080,940,768,540,390,320]:
            page.set_viewport_size({"width":width, "height":800})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (engine,lang,width)
            if axe and width in [1440,390]:
                page.add_script_tag(path=axe)
                violations = page.evaluate("""async()=> (await axe.run({runOnly:{type:'tag',
                values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])""")
                assert not violations, (engine, lang, width, violations)
    page.reload()
    expect(loc("html")).to_have_attribute("lang", "es")
    click(".menu")
    expect(loc("nav")).to_be_visible()
    page.keyboard.press("Escape")
    expect(loc("nav")).to_be_hidden()
    click(".menu")
    click("nav a[href='#services']")
    expect(loc("nav")).to_be_hidden()
    click("#show-all")
    expect(loc("article:visible")).to_have_count(10)
    click("#faq summary >> nth=0")
    expect(loc("#faq details[open]")).to_have_count(1)
    for tile in loc(".tile").all():
        tile.click()
        expect(loc("dialog")).to_be_visible()
        page.wait_for_function("document.querySelector('dialog img').naturalWidth>0")
        page.keyboard.press("Escape")
    click(".rates summary")
    expect(loc(".rates .row")).to_have_count(17)
    page.select_option("#calculator [name=bed]", "6")
    expect(loc("#summary")).to_contain_text("personalizada")
    click("[data-share=wa]")
    assert "personalizada" in unquote(page.evaluate("draft"))
    click("#calculator [type=reset]")
    expect(loc(".total")).to_contain_text("$95")
    page.select_option("#calculator [name=bed]", "2")
    page.select_option("#calculator [name=clean]", "deep")
    page.fill("#calculator [name=bath]", "1")
    page.fill("#calculator [name=laundry]", "2")
    for name in ["emergency","grill","patio"]:
        page.check("#calculator [name="+name+"]")
    expect(loc(".total")).to_contain_text("$528.13")
    expect(loc("[name=bedrooms]")).to_have_value("2")
    click("#request")
    expect(loc("[name=bedrooms]")).to_have_value("2")
    expect(loc("[name=loads]")).to_have_value("2")
    expect(loc("[name=extraBath]")).to_have_value("1")
    expect(loc("[name=services]:checked")).to_have_count(5)
    page.evaluate("window.draft=null")
    click("#booking button[value=wa]")
    expect(loc("[name=name]")).to_be_focused()
    assert page.evaluate("window.draft") is None
    page.fill("[name=name]", "María & Joe")
    page.fill("[name=address]", "Red Hook #123")
    page.fill("[name=phone]", "123")
    page.fill("[name=date]", "2000-01-01")
    page.fill("[name=email]", "wrong")
    page.fill("[name=bathrooms]", "1.5")
    page.select_option("[name=type]", "villa")
    click("#booking button[value=sms]")
    expect(loc("#booking [aria-invalid=true]")).to_have_count(3)
    click("[data-lang=en]")
    expect(loc("[name=name]")).to_have_value("María & Joe")
    expect(loc("[name=language]")).to_have_value("en")
    expect(loc(".total")).to_contain_text("$528.13")
    expect(loc("#error-phone")).to_contain_text("phone")
    page.fill("[name=phone]", "+1 (340) 555-0100")
    page.fill("[name=date]", "2099-01-01")
    page.fill("[name=email]", "")
    page.fill("[name=notes]", "<b>Test + 5%</b>")
    click("#booking button[value=wa]")
    draft = unquote(page.evaluate("window.draft"))
    for part in ["https://wa.me/13404739222?text=", "Hello", "María & Joe", "Red Hook #123",
                 "1.5", "2 bedrooms", "BBQ", "Deep cleaning", "Emergency", "<b>Test + 5%</b>"]:
        assert part in draft, draft
    click("[data-lang=es]")
    click("#booking button[value=wa]")
    assert "Limpieza profunda" in unquote(page.evaluate("window.draft"))
    click("[data-lang=en]")
    page.goto(url+"es.html")
    expect(loc("html")).to_have_attribute("lang", "es")
    click("[data-lang=en]")
    page.reload()
    expect(loc("html")).to_have_attribute("lang", "en")
    assert not errors, errors
    print(engine, "passed", flush=True)
    page.close()


with sync_playwright() as pw:
    for name in (sys.argv[1:] or ["chromium"]):
        opts = {}
        if name=="chromium" and os.getenv("CHROMIUM"):
            opts["executable_path"] = os.getenv("CHROMIUM")
        browser = getattr(pw, name).launch(**opts)
        exercise(browser, name)
        browser.close()
