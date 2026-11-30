async def run_test(page, output_dir, page_url):
    from urllib.parse import urlsplit
    base='{0.scheme}://{0.netloc}'.format(urlsplit(page.url))
    await page.add_init_script("localStorage.setItem('chatbot_opened','true');document.cookie='cookie_consent='+JSON.stringify({necessary:true,analytics:false,marketing:false})+';path=/'")
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    for route in ['/servicios/ecommerce','/servicios/desarrollo-web-ia']:
        try:
            await page.goto(base+route)
            await page.get_by_test_id('service-detail-page').wait_for()
            for width in [320,360,390,768,960]:
                await page.set_viewport_size({'width':width,'height':540 if width==960 else 844})
                await page.wait_for_timeout(450)
                if route.endswith('ecommerce'):
                    root=page.get_by_test_id('ecommerce-platforms').locator('..')
                else:
                    root=page.get_by_test_id('web-guide-feature-0').locator('../..')
                await root.scroll_into_view_if_needed()
                await page.wait_for_timeout(400)
                overflow=await root.evaluate('''(root)=>[root,...root.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(e.scrollWidth>e.clientWidth+1||r.left < -1||r.right>innerWidth+1)}).map(e=>({tag:e.tagName,id:e.dataset.testid,text:e.textContent.slice(0,80),w:e.clientWidth,s:e.scrollWidth,rect:{l:e.getBoundingClientRect().left,r:e.getBoundingClientRect().right}}))''')
                # SVG intrinsic clientWidth is 0 despite a valid painted box: only HTML boxes represent content overflow.
                overflow=[e for e in overflow if e['tag'] not in ['svg','path','circle','line','polyline','rect','polygon']]
                print(('FAIL' if overflow else 'PASS'),'internal bounds',route,width,overflow)
                if route.endswith('ecommerce'):
                    if width<640:
                        cols=await page.get_by_test_id('ecommerce-features').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns')
                        assert len(cols.split())==1,cols
                    for expected in ['Reiniciar','Simular abandono']:
                        await page.get_by_test_id('ecommerce-recovery-toggle').click(force=True)
                        await page.wait_for_timeout(250)
                        assert await page.get_by_test_id('ecommerce-recovery-toggle').inner_text()==expected
                    if width==320:
                        await page.get_by_test_id('ecommerce-platforms').scroll_into_view_if_needed()
                        await page.screenshot(path='/app/test_reports/iteration15_visuals/automation_output/20261130_181107_9716a5bdb38c/ecommerce320.jpeg', type="jpeg", quality=40, full_page=False)
                else:
                    if width<640:
                        assert await page.get_by_test_id('web-guide-feature-0').locator('..').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns.split(" ").length')==1
                    details=['Responde consultas, califica leads','Meta tags, sitemap','Predice acciones','Optimizado para móvil']
                    for i,detail in enumerate(details):
                        await page.get_by_test_id('web-guide-feature-'+str(i)).click(force=True)
                        await page.wait_for_timeout(220)
                        assert await page.get_by_test_id('web-guide-feature-'+str(i)).get_attribute('aria-pressed')=='true'
                        assert await page.locator('[data-testid^="web-guide-feature-"][aria-pressed="true"]').count()==1
                        assert detail in await root.inner_text()
                print('PASS controls',route,width)
        except Exception as e:
            print('FAIL visual flow',route,repr(e))
    try:
        await page.goto(base+'/servicios/automatizacion')
        await page.get_by_test_id('service-detail-page').wait_for()
        guide=page.locator('h4').filter(has_text='Automatización Inteligente').locator('..')
        await guide.scroll_into_view_if_needed()
        await page.wait_for_timeout(700)
        colors=await guide.locator('div').evaluate_all('''es=>es.filter(e=>e.className.includes('cursor-pointer')||e.className.includes('mt-6')).map(e=>({text:e.textContent.slice(0,80),bg:getComputedStyle(e).backgroundColor}))''')
        print('AUTOMATION workflow/final colors',colors)
        assert len(colors)==5
        assert all(e['bg']=='rgb(238, 243, 247)' for e in colors),colors
        print('PASS Automation decorative cool backgrounds')
    except Exception as e:
        print('FAIL Automation',repr(e))
    print('PAGE ERRORS',errors)
    error_text=await page.evaluate("""() => {const errorElements = Array.from(document.querySelectorAll('.error, [class*="error"], [id*="error"]'));return errorElements.map(el => el.textContent).join(', ');} """)
    print(f'Found error message: {error_text}' if error_text else 'No error messages found on the page')
