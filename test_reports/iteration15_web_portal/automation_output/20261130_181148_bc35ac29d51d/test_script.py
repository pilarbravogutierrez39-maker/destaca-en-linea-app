async def run_test(page, output_dir, page_url):
    import json
    from urllib.parse import urlsplit
    base='{0.scheme}://{0.netloc}'.format(urlsplit(page.url))
    await page.add_init_script("localStorage.setItem('chatbot_opened','true');document.cookie='cookie_consent='+JSON.stringify({necessary:true,analytics:false,marketing:false})+';path=/'")
    try:
        await page.goto(base+'/servicios/desarrollo-web-ia')
        await page.get_by_test_id('web-guide-feature-0').wait_for()
        for width in [320,360,390,768,960]:
            await page.set_viewport_size({'width':width,'height':540 if width==960 else 844})
            root=page.get_by_test_id('web-guide-feature-0').locator('../..')
            await root.scroll_into_view_if_needed()
            await page.wait_for_timeout(400)
            print('WEB GRID',width,await page.get_by_test_id('web-guide-feature-0').locator('..').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns'))
            for i in [1,2,3,0]:
                btn=page.get_by_test_id('web-guide-feature-'+str(i))
                await btn.scroll_into_view_if_needed()
                await page.evaluate('window.scrollBy(0,-120)')
                await page.wait_for_timeout(250)
                await btn.click(force=True)
                await page.wait_for_timeout(400)
                selected=await btn.get_attribute('aria-pressed')
                heading=await root.locator('h5').inner_text()
                detail=await root.locator('h5').locator('../..').inner_text()
                print('WEB SELECT',width,i,selected,heading,detail)
                assert selected=='true',(width,i,selected)
                assert await page.locator('[data-testid^="web-guide-feature-"][aria-pressed="true"]').count()==1
                assert heading in ['Chatbots IA','SEO Automático','Analytics Predictivo','Diseño Responsive']
            overflow=await root.locator('*').evaluate_all('''es=>es.filter(e=>e instanceof HTMLElement&&e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>({text:e.textContent.slice(0,60),w:e.clientWidth,s:e.scrollWidth}))''')
            print(('FAIL' if overflow else 'PASS'),'Web internal content',width,overflow)
        print('PASS Web feature switching at all five widths')
    except Exception as e:
        print('FAIL Web',repr(e))
    try:
        await page.goto(base+'/servicios/automatizacion')
        guide=page.locator('h4').filter(has_text='Automatización Inteligente').locator('..')
        await guide.wait_for()
        backgrounds=await guide.locator('div').evaluate_all('''es=>es.filter(e=>e.className.includes('cursor-pointer')||e.className.includes('mt-6')).map(e=>getComputedStyle(e).backgroundColor)''')
        assert len(backgrounds)==5 and all(c=='rgb(234, 240, 245)' for c in backgrounds),backgrounds
        print('PASS cool Automation panels',backgrounds)
    except Exception as e:
        print('FAIL Automation',repr(e))
    try:
        project={'id':'TEST_visual15','name':'TEST_Proyecto visual','description':'Solo simulación de navegador','product_key':'custom_website','total_amount':1000,'amount_paid':0,'amount_remaining':1000,'currency':'eur','payment_status':'pending'}
        async def portal_fixture(route):
            path=urlsplit(route.request.url).path
            data={'/api/portal/me':{'id':'TEST_browser','razon_social':'TEST_Browser fixture','contact_name':'TEST_Visual','account_type':'business'},'/api/portal/projects':[project],'/api/portal/invoices':[],'/api/portal/maintenance':{'status':'none'}}
            if route.request.method!='GET' or path not in data:
                await route.abort()
                print('BLOCKED unexpected simulated portal request',route.request.method,path)
            else:
                await route.fulfill(status=200,content_type='application/json',body=json.dumps(data[path]))
        await page.route('**/api/portal/**',portal_fixture)
        await page.evaluate("localStorage.setItem('portalToken','TEST_BROWSER_FIXTURE_NOT_JWT')")
        await page.set_viewport_size({'width':390,'height':844})
        await page.goto(base+'/portal/dashboard')
        await page.get_by_test_id('pay-deposit-btn-TEST_visual15').click(force=True)
        await page.get_by_test_id('deposit-modal').wait_for()
        await page.wait_for_timeout(250)
        for pct,amount in [(30,'300'),(50,'500'),(100,'1000')]:
            btn=page.get_by_test_id('deposit-pct-'+str(pct))
            await btn.click(force=True)
            await page.wait_for_timeout(300)
            style=await btn.evaluate('(e)=>({color:getComputedStyle(e).borderColor,width:getComputedStyle(e).borderWidth,text:e.textContent,selected:e.classList.contains("border-violet-500")})')
            assert style['color']=='rgb(0, 109, 168)' and style['width']=='2px' and style['selected'],style
            assert amount in style['text'].replace('.',''),style
            assert await page.locator('[data-testid^="deposit-pct-"].border-violet-500').count()==1
            print('PASS BROWSER SIMULATED deposit',pct,style)
        warning=await page.get_by_test_id('project-status-TEST_visual15').evaluate('(e)=>({color:getComputedStyle(e).color,bg:getComputedStyle(e).backgroundColor})')
        print('SEMANTIC AMBER pending status retained',warning)
        assert warning['color']=='rgb(138, 75, 0)',warning
        await page.screenshot(path='/app/test_reports/iteration15_web_portal/automation_output/20261130_181148_bc35ac29d51d/deposit-selected.jpeg', type="jpeg", quality=40, full_page=False)
        await page.get_by_test_id('deposit-modal-close').click(force=True)
        print('PASS simulated portal closed without checkout')
    except Exception as e:
        print('FAIL simulated portal',repr(e))
    error_text=await page.evaluate("""() => {const errorElements = Array.from(document.querySelectorAll('.error, [class*="error"], [id*="error"]'));return errorElements.map(el => el.textContent).join(', ');} """)
    print(f'Found error message: {error_text}' if error_text else 'No error messages found on the page')
