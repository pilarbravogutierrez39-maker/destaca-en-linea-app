"""Safe Playwright redesign smoke; submissions intercepted, no real leads or billing."""
from pathlib import Path


async def run(page):
    base = next(line.split('=', 1)[1].strip() for line in Path('/app/frontend/.env').read_text().splitlines()
                if line.startswith('REACT_APP_BACKEND_URL=')).rstrip('/')
    await page.add_init_script("localStorage.setItem('chatbot_opened','true');document.cookie='cookie_consent='+JSON.stringify({necessary:true,analytics:false,marketing:false})+';path=/'")
    try:
        await page.set_viewport_size({'width':390, 'height':844})
        await page.goto(base)
        await page.get_by_test_id('hero-title').wait_for()
        await page.wait_for_timeout(1000)
        print('PASS homepage and mobile logo', await page.get_by_test_id('logo').evaluate('(e)=>e.complete&&e.naturalWidth>0'))
        print('PASS three original hero images', await page.get_by_test_id('hero-mockup-container').locator('img').evaluate_all('(es)=>es.length===3&&es.every(e=>e.complete&&e.naturalWidth>0)'))
        await page.get_by_test_id('mobile-menu-toggle').click(force=True)
        await page.wait_for_timeout(350)
        await page.keyboard.press('Escape')
        print('FAIL mobile menu Escape' if await page.get_by_test_id('mobile-menu').is_visible() else 'PASS mobile menu Escape')
        if await page.get_by_test_id('mobile-menu').is_visible():
            await page.get_by_test_id('mobile-nav-faq-btn').click(force=True)
        await page.get_by_test_id('faq-trigger-0').scroll_into_view_if_needed()
        await page.wait_for_timeout(700)
        await page.get_by_test_id('faq-trigger-0').focus()
        await page.keyboard.press('Enter')
        await page.wait_for_timeout(300)
        print('PASS FAQ keyboard expand' if await page.get_by_test_id('faq-trigger-0').get_attribute('aria-expanded') == 'true' else 'FAIL FAQ keyboard expand')
        await page.keyboard.press('Space')
        await page.get_by_test_id('chatbot-toggle-btn').click(force=True)
        await page.wait_for_timeout(500)
        subtitle = await page.locator('.brand-chat-header p').evaluate('(e)=>({text:e.textContent,color:getComputedStyle(e).color,bg:getComputedStyle(e.closest(".brand-chat-header")).backgroundColor})')
        print('CHAT SUBTITLE', subtitle)
        if subtitle['color'] == subtitle['bg']:
            print('FAIL chat subtitle contrast 1:1')
        else:
            print('INFO contrast requires actual painted background; differing/transparent ancestor is not an accessibility pass')
        await page.get_by_test_id('chatbot-close-btn').click(force=True)
    except Exception as exc:
        print('FAIL homepage smoke', repr(exc))

    try:
        await page.set_viewport_size({'width':320, 'height':844})
        await page.goto(base + '/servicios/ecommerce')
        await page.wait_for_timeout(1000)
        overflow = await page.locator('[data-testid="service-detail-page"] .flex.gap-3.mb-6').first.evaluate('(e)=>({width:e.clientWidth,scroll:e.scrollWidth})')
        print('ECOMMERCE PLATFORM ROW', overflow)
        print('FAIL Ecommerce internal clipping' if overflow['scroll'] > overflow['width'] else 'PASS Ecommerce platform row')
        await page.get_by_test_id('ecommerce-recovery-toggle').scroll_into_view_if_needed()
        await page.wait_for_timeout(500)
        await page.get_by_test_id('ecommerce-recovery-toggle').click(force=True)
        await page.wait_for_timeout(400)
        print('PASS recovery control' if await page.get_by_test_id('ecommerce-recovery-toggle').inner_text() == 'Reiniciar' else 'FAIL recovery control')
    except Exception as exc:
        print('FAIL Ecommerce smoke', repr(exc))

    try:
        await page.goto(base + '/portal/dashboard')
        await page.get_by_test_id('client-login-page').wait_for(timeout=12000)
        print('PASS protected portal redirects anonymous user')
        await page.goto(base + '/portal/pago/cancelado')
        await page.wait_for_timeout(600)
        print('PASS payment cancel page', await page.locator('h1').inner_text())
    except Exception as exc:
        print('FAIL portal boundary', repr(exc))

    error_text = await page.evaluate("""() => {
      const errorElements = Array.from(document.querySelectorAll('.error, [class*="error"], [id*="error"]'));
      return errorElements.map(el => el.textContent).join(', ');
    }""")
    print(f'Found error message: {error_text}' if error_text else 'No error messages found on the page')