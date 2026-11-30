async def run_test(page, output_dir, page_url):
    import json
    from urllib.parse import urlsplit
    base='{0.scheme}://{0.netloc}'.format(urlsplit(page.url))
    promo={'id':'TEST_iteration15_browser_only','title':'TEST_Cupón de prueba','coupon_code':'TEST_CUPON15','cta_text':'Ver oferta','cta_link':'#contacto','show_countdown':False}
    async def fixture(route):
        await route.fulfill(status=200,content_type='application/json',body=json.dumps({'promotion':promo}))
    await page.route('**/api/promotions/active',fixture)
    await page.add_init_script("localStorage.setItem('chatbot_opened','true');sessionStorage.removeItem('promo_seen_TEST_iteration15_browser_only');document.cookie='cookie_consent='+JSON.stringify({necessary:true,analytics:false,marketing:false})+';path=/'")
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    await page.set_viewport_size({'width':390,'height':844})
    for mode in ['denied','unavailable','granted']:
        try:
            await page.context.clear_permissions()
            if mode=='granted':
                await page.context.grant_permissions(['clipboard-read','clipboard-write'],origin=base)
            await page.goto(base)
            await page.get_by_test_id('promo-popup').wait_for(timeout=10000)
            if mode=='denied':
                await page.evaluate("Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:()=>Promise.reject(new DOMException('TEST permission denied','NotAllowedError'))})")
            if mode=='unavailable':
                await page.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined})")
            await page.get_by_test_id('promo-coupon-btn').click(force=True)
            await page.wait_for_timeout(350)
            toast=await page.locator('[data-sonner-toast]').inner_text()
            if mode=='granted':
                assert 'Cupón copiado' in toast,toast
                assert await page.evaluate('navigator.clipboard.readText()')=='TEST_CUPON15'
            else:
                assert 'Puedes seleccionar y copiar el código manualmente' in toast,toast
                selected=await page.get_by_test_id('promo-coupon-code').evaluate('(e)=>{const r=document.createRange();r.selectNodeContents(e);const s=window.getSelection();s.removeAllRanges();s.addRange(r);return {selection:s.toString(),userSelect:getComputedStyle(e).userSelect}}')
                assert selected=={'selection':'TEST_CUPON15','userSelect':'text'},selected
            assert await page.locator('iframe#webpack-dev-server-client-overlay').count()==0
            assert not errors,errors
            await page.get_by_test_id('promo-close-btn').click(force=True)
            await page.get_by_test_id('promo-popup').wait_for(state='detached')
            await page.get_by_test_id('mobile-menu-toggle').click(force=True)
            await page.get_by_test_id('mobile-menu').wait_for()
            await page.keyboard.press('Escape')
            print('PASS BROWSER SIMULATED promo',mode,'toast:',toast,'page remains interactive; no unhandled error/overlay')
        except Exception as e:
            print('FAIL promo',mode,repr(e))
    error_text=await page.evaluate("""() => {const errorElements = Array.from(document.querySelectorAll('.error, [class*="error"], [id*="error"]'));return errorElements.map(el => el.textContent).join(', ');} """)
    print(f'Found error message: {error_text}' if error_text else 'No error messages found on the page')
    print('PAGE ERRORS',errors)
