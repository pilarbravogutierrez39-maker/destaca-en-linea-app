async def run_test(page, output_dir, page_url):
    try:
        await page.set_viewport_size({'width':390,'height':844})
        await page.get_by_test_id('hero-title').wait_for()
        print('PASS public frontend loads')
        print('COOKIE IDS', await page.locator('[data-testid*="cookie"]').evaluate_all('(es)=>es.map(e=>e.dataset.testid)'))
        await page.screenshot(path='/app/test_reports/iteration15_initial/automation_output/20261130_180740_f72d6887e97e/home.jpeg', type="jpeg", quality=40, full_page=False)
    except Exception as e:
        print('FAIL initial load',str(e))
