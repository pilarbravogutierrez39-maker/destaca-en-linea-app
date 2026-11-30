async def run_test(page, output_dir, page_url):
    try:
     await page.set_viewport_size({"width":1920,"height":1080})
     await page.wait_for_selector('[data-testid="navbar"]')
     await page.wait_for_timeout(1800)
     print('PASS frontend load', await page.title())
     print('TESTIDS', await page.locator('[data-testid]').evaluate_all('(els)=>els.map(e=>e.dataset.testid)'))
     await page.screenshot(path='/app/test_reports/redesign_public/automation_output/20261130_174655_5ad0da11e9c2/home.jpeg', type="jpeg", quality=40, full_page=False)
    except Exception as e: print('FAIL frontend load',str(e))
