async def run_test(page, output_dir, page_url):
    try:
     await page.set_viewport_size({'width':390,'height':844})
     await page.get_by_test_id('client-login-page').wait_for(timeout=12000)
     print('PASS anonymous protected route redirects',page.url)
     await page.get_by_test_id('login-email-input').fill('qa.b2b@example.com')
     await page.get_by_test_id('login-password-input').fill('secret123')
     await page.get_by_test_id('login-submit-button').click(force=True)
     await page.wait_for_timeout(1800)
     if await page.get_by_test_id('client-dashboard-page').is_visible():
      print('PASS real existing QA portal login')
      await page.screenshot(path='/app/test_reports/redesign_portal/automation_output/20261130_175309_e3924b51ca25/dashboard-real.jpeg', type="jpeg", quality=40, full_page=False)
     else:
      print('QA ACCOUNT NOT VALID',await page.get_by_test_id('login-error').inner_text())
     base=page.url.split('/portal')[0]
     await page.goto(base+'/portal/registro')
     await page.get_by_test_id('account-type-individual').click(force=True)
     assert await page.get_by_test_id('ind-full-name').is_visible()
     print('PASS individual registration fields')
     await page.get_by_test_id('account-type-business').click(force=True)
     assert await page.get_by_test_id('reg-tax-id').is_visible()
     print('PASS business registration fields; no submit')
     await page.screenshot(path='/app/test_reports/redesign_portal/automation_output/20261130_175309_e3924b51ca25/register-mobile.jpeg', type="jpeg", quality=40, full_page=False)
     # Intercept OAuth navigation before it leaves the app; no OAuth account interaction.
     targets=[]
     async def google_redirect(route):
      targets.append(route.request.url)
      await route.abort()
     await page.route('https://auth.emergentagent.com/**',google_redirect)
     await page.get_by_test_id('google-signup-button').click(force=True)
     await page.wait_for_timeout(600)
     print('GOOGLE REDIRECT',targets)
     await page.goto(base+'/portal/pago/cancelado')
     await page.wait_for_timeout(700)
     print('PASS cancel accessible',await page.locator('h1').all_text_contents())
    except Exception as e: print('FAIL portal',repr(e))
