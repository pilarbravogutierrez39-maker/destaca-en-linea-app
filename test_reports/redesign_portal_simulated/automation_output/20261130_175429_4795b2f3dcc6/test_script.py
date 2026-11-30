async def run_test(page, output_dir, page_url):
    import json
    try:
     base=page.url.split('/portal')[0]
     client={'id':'TEST_SIMULATED','account_type':'business','razon_social':'TEST_Visual Company','contact_name':'TEST_Reader','email':'TEST_visual@example.invalid'}
     project={'id':'TEST_PROJECT','name':'TEST_Web Project','description':'TEST_Visual only. No real billing.','product_key':'custom_website','total_amount':1000,'amount_paid':0,'amount_remaining':1000,'currency':'eur','payment_status':'pending'}
     intercepted=[]
     async def portal_fixture(route):
      path=route.request.url.split('/api/portal')[-1].split('?')[0]
      intercepted.append(path)
      data={'/login':{'token':'TEST_SIMULATED_NOT_A_JWT','client':client},'/me':client,'/projects':[project],'/maintenance':{'status':'none'},'/invoices':[]}.get(path,{'detail':'TEST_BLOCKED_NO_PAYMENT'})
      await route.fulfill(status=200 if path in ['/login','/me','/projects','/maintenance','/invoices'] else 403,content_type='application/json',body=json.dumps(data))
     await page.route('**/api/portal/**',portal_fixture)
     await page.get_by_test_id('login-email-input').fill('TEST_visual@example.invalid')
     await page.get_by_test_id('login-password-input').fill('TEST_not_real')
     await page.get_by_test_id('login-submit-button').click(force=True)
     await page.get_by_test_id('project-card-TEST_PROJECT').wait_for()
     await page.wait_for_timeout(800)
     await page.set_viewport_size({'width':1920,'height':1080})
     await page.screenshot(path='/app/test_reports/redesign_portal_simulated/automation_output/20261130_175429_4795b2f3dcc6/dashboard.jpeg', type="jpeg", quality=40, full_page=False)
     for w in [320,360,390,768,1024,1440,1920]:
      await page.set_viewport_size({'width':w,'height':844 if w<768 else 1080})
      await page.wait_for_timeout(300)
      print('SIMULATED PORTAL WIDTH',w,await page.evaluate('document.documentElement.scrollWidth'))
     await page.set_viewport_size({'width':390,'height':844})
     await page.get_by_test_id('pay-deposit-btn-TEST_PROJECT').click(force=True)
     await page.wait_for_timeout(400)
     for pct in [30,50,100]:
      await page.get_by_test_id('deposit-pct-'+str(pct)).click(force=True)
      await page.wait_for_timeout(250)
      print('SIMULATED DEPOSIT',pct,await page.get_by_test_id('deposit-pct-'+str(pct)).inner_text(),await page.get_by_test_id('deposit-pct-'+str(pct)).evaluate('(e)=>({bg:getComputedStyle(e).backgroundColor,border:getComputedStyle(e).borderColor})'))
     await page.screenshot(path='/app/test_reports/redesign_portal_simulated/automation_output/20261130_175429_4795b2f3dcc6/deposit.jpeg', type="jpeg", quality=40, full_page=False)
     await page.get_by_test_id('deposit-modal-close').click(force=True)
     print('NO CHECKOUT REQUEST',not any('checkout' in x for x in intercepted))
     await page.get_by_test_id('logout-button').click(force=True)
     print('PASS SIMULATED dashboard and deposit visuals; no real auth bypass or checkout')
    except Exception as e: print('FAIL SIMULATED portal',repr(e))
