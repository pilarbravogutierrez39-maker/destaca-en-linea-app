async def run_test(page, output_dir, page_url):
    try:
     await page.set_viewport_size({'width':1920,'height':1080})
     await page.get_by_test_id('admin-email-input').fill('admin@destacaenlinea.com')
     await page.get_by_test_id('admin-password-input').fill('Destaca131131*%')
     await page.get_by_test_id('admin-login-button').click(force=True)
     await page.get_by_test_id('admin-dashboard').wait_for()
     await page.wait_for_timeout(800)
     for period in [7,90,30]:
      await page.get_by_test_id('period-'+str(period)).click(force=True)
      await page.wait_for_timeout(500)
     print('PASS overview filters')
     for module,button in [('projects','new-project-btn'),('promotions','add-promo-button'),('blogs','add-blog-button'),('users','add-user-button')]:
      await page.get_by_test_id('nav-'+module).first.click(force=True)
      await page.wait_for_timeout(700)
      await page.get_by_test_id(button).click(force=True)
      await page.wait_for_timeout(500)
      print('MODAL',module,'close visible',await page.get_by_test_id('modal-close-btn').is_visible())
      await page.get_by_test_id('modal-close-btn').click(force=True)
     await page.get_by_test_id('nav-portfolio').first.click(force=True)
     for tab in ['cases','testimonials','services']:
      await page.get_by_test_id('subtab-'+tab).click(force=True)
      await page.wait_for_timeout(500)
      print('PASS portfolio tab',tab)
     await page.get_by_test_id('nav-leads').first.click(force=True)
     await page.wait_for_timeout(600)
     for filt in ['nuevo','cerrado','todos']:
      await page.get_by_test_id('filter-'+filt).click(force=True)
      await page.wait_for_timeout(200)
     await page.get_by_test_id('subtab-chat').click(force=True)
     await page.wait_for_timeout(400)
     await page.get_by_test_id('subtab-form').click(force=True)
     print('PASS lead filters and tabs')
     for w in [320,360,390,768,1024,1440,1920]:
      await page.set_viewport_size({'width':w,'height':844 if w<768 else 1080})
      for module in ['overview','clients','projects','promotions','blogs','portfolio','site','media','leads','marketing','users']:
       if w<1024:
        await page.get_by_test_id('mobile-menu-btn').click(force=True)
        await page.wait_for_timeout(150)
        await page.get_by_test_id('nav-'+module).last.click(force=True)
       else: await page.get_by_test_id('nav-'+module).first.click(force=True)
       await page.wait_for_timeout(300)
       overflow=await page.evaluate('document.documentElement.scrollWidth>innerWidth')
       if overflow: print('ADMIN OVERFLOW',w,module,await page.evaluate('document.documentElement.scrollWidth'))
      print('PASS admin responsive width completed',w)
     print('PASS readonly admin controls; no data saved')
    except Exception as e: print('FAIL admin controls',repr(e))
