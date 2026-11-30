async def run_test(page, output_dir, page_url):
    import json
    try:
     await page.evaluate("localStorage.setItem('chatbot_opened','true');document.cookie='cookie_consent='+JSON.stringify({necessary:true,analytics:false,marketing:false})+';path=/'")
     base=page.url.rstrip('/')
     for slug in ['email-marketing','google-ads','desarrollo-web-ia','ecommerce','automatizacion','escalamiento']:
      await page.goto(base+'/servicios/'+slug)
      await page.wait_for_timeout(900)
      print('SERVICE',slug,'H1',await page.locator('h1').all_text_contents(),'title',await page.title())
      print('SEO',slug,await page.locator('link[rel="canonical"]').get_attribute('href'),await page.locator('script[type="application/ld+json"]').count())
      for w in [320,390,768,1024,1440,1920]:
       await page.set_viewport_size({'width':w,'height':844 if w<768 else 1080})
       await page.evaluate('window.scrollTo(0,document.body.scrollHeight/2)')
       await page.wait_for_timeout(450)
       print('SERVICE_WIDTH',slug,w,await page.evaluate('document.documentElement.scrollWidth'))
      if slug=='google-ads':
       for idx in [1,2,0]:
        await page.get_by_test_id('ads-guide-tab-'+str(idx)).click(force=True)
        await page.wait_for_timeout(350)
        print('PASS ADS TAB',idx)
        if idx==1:
         await page.get_by_test_id('ads-add-keyword').click(force=True)
         assert await page.get_by_test_id('ads-remove-keyword-3').count()==1
         await page.get_by_test_id('ads-remove-keyword-3').click(force=True)
         print('PASS keyword add/remove')
      if slug=='ecommerce':
       await page.get_by_test_id('ecommerce-recovery-toggle').click(force=True)
       await page.wait_for_timeout(400)
       assert await page.get_by_test_id('ecommerce-recovery-toggle').inner_text()=='Reiniciar'
       await page.get_by_test_id('ecommerce-recovery-toggle').click(force=True)
       print('PASS recovery toggle')
      if slug in ['ecommerce','escalamiento']:
       await page.set_viewport_size({'width':390,'height':844})
       await page.evaluate('window.scrollTo(0,500)')
       await page.wait_for_timeout(500)
       await page.screenshot(path=f"/app/test_reports/redesign_services/automation_output/20261130_175050_f14fdd57906c/{slug}-mobile.jpeg", type="jpeg", quality=40, full_page=False)
     # real dynamic blog
     await page.goto(base+'/blog')
     await page.wait_for_timeout(1000)
     print('BLOG_LINKS',await page.locator('a[data-testid^="blog-"]').evaluate_all('(es)=>es.map(e=>({id:e.dataset.testid,href:e.getAttribute("href")}))'))
     await page.get_by_test_id('blog-featured-link').click(force=True)
     await page.get_by_test_id('blog-detail-title').wait_for()
     print('PASS BLOG DETAIL',await page.get_by_test_id('blog-detail-title').inner_text())
     await page.get_by_test_id('blog-article-content').scroll_into_view_if_needed()
     await page.wait_for_timeout(700)
     print('BLOG_IMAGES',await page.locator('main img').evaluate_all('(es)=>es.map(e=>({loaded:e.complete&&e.naturalWidth>0,src:e.src}))'))
     await page.screenshot(path='/app/test_reports/redesign_services/automation_output/20261130_175050_f14fdd57906c/blog-mobile.jpeg', type="jpeg", quality=40, full_page=False)
     for path,testid in [('/blog/TEST_missing_redesign','blog-error-page'),('/servicios/TEST_missing','service-not-found'),('/politica-privacidad','privacy-page'),('/terminos-condiciones','terms-page')]:
      await page.goto(base+path)
      await page.wait_for_timeout(700)
      print('ROUTE',path,'testid_present',await page.get_by_test_id(testid).count(),'H1',await page.locator('h1').all_text_contents(),'overflow',await page.evaluate('document.documentElement.scrollWidth>innerWidth'))
     print('PASS route scan complete')
    except Exception as e: print('FAIL route scan',repr(e))
