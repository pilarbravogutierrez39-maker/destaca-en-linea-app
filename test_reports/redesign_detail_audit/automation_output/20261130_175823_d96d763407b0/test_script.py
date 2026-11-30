async def run_test(page, output_dir, page_url):
    try:
     await page.set_viewport_size({'width':320,'height':844})
     await page.wait_for_timeout(3200)
     if await page.get_by_test_id('cookie-reject-button').is_visible(): await page.get_by_test_id('cookie-reject-button').click(force=True)
     if await page.get_by_test_id('chatbot-panel').is_visible():
      print('CHAT HEADER STYLES',await page.locator('.brand-chat-header p,.brand-chat-header h3').evaluate_all('(es)=>es.map(e=>({text:e.textContent,color:getComputedStyle(e).color,bg:getComputedStyle(e.closest(".brand-chat-header")).backgroundColor,font:getComputedStyle(e).fontSize}))'))
      await page.get_by_test_id('chatbot-close-btn').click(force=True)
     await page.evaluate('window.scrollTo(0,430)')
     await page.wait_for_timeout(900)
     print('ECOMMERCE INTERNAL_OVERFLOW',await page.locator('[data-testid="service-detail-page"] div').evaluate_all('(es)=>es.filter(e=>e.children.length&&e.scrollWidth>e.clientWidth+2&&e.clientWidth>40).map(e=>({class:e.className,width:e.clientWidth,scroll:e.scrollWidth,text:e.textContent.slice(0,90)})).slice(0,12)'))
     await page.screenshot(path='/app/test_reports/redesign_detail_audit/automation_output/20261130_175823_d96d763407b0/ecommerce320.jpeg', type="jpeg", quality=40, full_page=False)
     # Contact field/label colors and chatbot header contrast from actual computed values.
     base=page.url.split('/servicios')[0]
     await page.add_init_script("localStorage.setItem('chatbot_opened','true')")
     await page.goto(base+'/')
     await page.wait_for_timeout(1000)
     await page.get_by_test_id('contact-form').scroll_into_view_if_needed()
     await page.wait_for_timeout(900)
     print('CONTACT_STYLES',await page.locator('[data-testid="contact-form"] label,[data-testid="form-telefono"]').evaluate_all('(es)=>es.map(e=>({tag:e.tagName,text:e.textContent.slice(0,35),color:getComputedStyle(e).color,bg:getComputedStyle(e).backgroundColor}))'))
     print('INTERACTIVE TESTID MISSING',await page.locator('button,a,input,select,textarea').evaluate_all('(es)=>es.filter(e=>e.getBoundingClientRect().width>0&&!e.dataset.testid).map(e=>({tag:e.tagName,text:e.textContent.slice(0,40),id:e.id})).slice(0,20)'))
     error_text=await page.evaluate("""() => { const errorElements = Array.from(document.querySelectorAll('.error, [class*="error"], [id*="error"]')); return errorElements.map(el => el.textContent).join(', '); }""")
     print(f'Found error message: {error_text}' if error_text else 'No error messages found on the page')
    except Exception as e: print('FAIL detail audit',repr(e))
