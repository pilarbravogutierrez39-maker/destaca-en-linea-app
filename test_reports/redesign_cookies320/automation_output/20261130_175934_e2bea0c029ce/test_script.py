async def run_test(page, output_dir, page_url):
    try:
     await page.set_viewport_size({'width':320,'height':844})
     await page.wait_for_timeout(3000)
     if await page.get_by_test_id('chatbot-close-btn').is_visible(): await page.get_by_test_id('chatbot-close-btn').click(force=True)
     await page.get_by_test_id('cookie-configure-button').click(force=True)
     await page.wait_for_timeout(900)
     print('COOKIE PREF BUTTONS',await page.locator('[data-testid^="cookie-toggle-"]').evaluate_all('(es)=>es.map(e=>({id:e.dataset.testid,rect:e.getBoundingClientRect().toJSON(),pressed:e.getAttribute("aria-pressed")}))'))
     print('COOKIE INTERNAL_OVERFLOW',await page.get_by_test_id('cookie-banner').evaluate('(e)=>({width:e.clientWidth,scroll:e.scrollWidth,height:e.clientHeight,scrollHeight:e.scrollHeight})'))
     await page.screenshot(path='/app/test_reports/redesign_cookies320/automation_output/20261130_175934_e2bea0c029ce/cookies320.jpeg', type="jpeg", quality=40, full_page=False)
     print('PASS cookie preferences inspection')
    except Exception as e: print('FAIL cookie preferences inspection',repr(e))
