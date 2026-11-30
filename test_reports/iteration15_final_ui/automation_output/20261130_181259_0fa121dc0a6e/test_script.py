async def run_test(page, output_dir, page_url):
    from urllib.parse import urlsplit
    base='{0.scheme}://{0.netloc}'.format(urlsplit(page.url))
    await page.add_init_script("""localStorage.setItem('chatbot_opened','true');document.cookie='cookie_consent='+JSON.stringify({necessary:true,analytics:false,marketing:false})+';path=/';window.__resizeErrors=[];window.__observerSources=[];window.addEventListener('error',e=>{if(String(e.message).includes('ResizeObserver'))window.__resizeErrors.push({message:e.message,file:e.filename,line:e.lineno,stack:e.error?.stack,sources:window.__observerSources})});if(window.ResizeObserver){const Native=window.ResizeObserver;window.ResizeObserver=class extends Native{constructor(cb){const info={stack:new Error('ResizeObserver constructed').stack,targets:[]};super((entries,o)=>{info.lastDelivery=performance.now();cb(entries,o)});this.__info=info;window.__observerSources.push(info)}observe(target,opts){this.__info.targets.push(target.tagName+'.'+target.className);return super.observe(target,opts)}}}""")
    try:
        await page.goto(base+'/servicios/desarrollo-web-ia')
        await page.get_by_test_id('web-guide-feature-0').wait_for()
        root=page.get_by_test_id('web-guide-feature-0').locator('xpath=ancestor::div[.//h4][1]')
        expected=[('Chatbots IA','Responde consultas'),('SEO Automático','Meta tags'),('Analytics Predictivo','Predice acciones'),('Diseño Responsive','Optimizado para móvil')]
        for width in [320,360,390,768,960]:
            await page.set_viewport_size({'width':width,'height':540 if width==960 else 844})
            await page.wait_for_timeout(350)
            columns=await page.get_by_test_id('web-guide-feature-0').evaluate('(e)=>getComputedStyle(e.closest(".grid")).gridTemplateColumns')
            if width<640:
                assert len(columns.split())==1,columns
            for i in [1,2,3,0]:
                btn=page.get_by_test_id('web-guide-feature-'+str(i))
                await btn.scroll_into_view_if_needed()
                await page.evaluate('window.scrollBy(0,-150)')
                await page.wait_for_timeout(200)
                await btn.click(force=True)
                await page.wait_for_timeout(350)
                assert await btn.get_attribute('aria-pressed')=='true',(width,i)
                assert await page.locator('[data-testid^="web-guide-feature-"][aria-pressed="true"]').count()==1
                assert await root.locator('h5').inner_text()==expected[i][0]
                assert expected[i][1] in await root.inner_text()
            overflow=await root.evaluate('''r=>[r,...r.querySelectorAll('*')].filter(e=>e instanceof HTMLElement&&e.clientWidth&&(e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().left< -1||e.getBoundingClientRect().right>innerWidth+1)).map(e=>({tag:e.tagName,text:e.textContent.slice(0,70),w:e.clientWidth,s:e.scrollWidth}))''')
            assert not overflow,overflow
            print('PASS Web guide one-column/reflow and four selectable details',width,columns)
    except Exception as e:
        print('FAIL Web final attempt',repr(e))
    try:
        await page.set_viewport_size({'width':320,'height':844})
        await page.goto(base+'/servicios/ecommerce')
        await page.get_by_test_id('ecommerce-recovery-toggle').click(force=True)
        guide=page.get_by_test_id('ecommerce-platforms').locator('xpath=ancestor::div[.//h4][1]')
        await page.wait_for_timeout(350)
        overflow=await guide.evaluate('''r=>[r,...r.querySelectorAll('*')].filter(e=>e instanceof HTMLElement&&e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>({text:e.textContent.slice(0,100),w:e.clientWidth,s:e.scrollWidth}))''')
        print(('FAIL' if overflow else 'PASS'),'Ecommerce full guide recovery active 320',overflow)
    except Exception as e:
        print('FAIL Ecommerce active recovery',repr(e))
    for cycle in [1,2]:
        try:
            await page.set_viewport_size({'width':1920,'height':1080})
            await page.goto(base)
            await page.get_by_test_id('hero-title').wait_for()
            await page.get_by_test_id('language-selector').first.click(force=True)
            codes=await page.locator('[data-testid^="lang-"]').evaluate_all('(es)=>es.map(e=>e.dataset.testid)')
            assert len(codes)==6,codes
            for index,code in enumerate(codes):
                if index:
                    await page.get_by_test_id('language-selector').first.click(force=True)
                await page.wait_for_timeout(200)
                await page.get_by_test_id(code).click(force=True)
                await page.wait_for_timeout(250)
            for anchor in ['nav-servicios-btn','nav-casos-btn','nav-proceso-btn','nav-faq-btn','nav-contacto-btn']:
                await page.get_by_test_id(anchor).click(force=True)
                await page.wait_for_timeout(300)
            await page.set_viewport_size({'width':768,'height':1024})
            await page.wait_for_timeout(1200)
            resize=await page.evaluate('({errors:window.__resizeErrors,observerCount:window.__observerSources.length,sources:window.__observerSources})')
            overlay=await page.locator('iframe#webpack-dev-server-client-overlay').count()
            print('RESIZE CYCLE',cycle,'OVERLAY',overlay,'INSTRUMENTATION',resize)
            assert not overlay and not resize['errors']
            print('PASS resize sequence',cycle,'six languages + five anchors + 1920->768; ResizeObserver not reproduced')
        except Exception as e:
            print('FAIL resize sequence',cycle,repr(e))
    error_text=await page.evaluate("""() => {const errorElements = Array.from(document.querySelectorAll('.error, [class*="error"], [id*="error"]'));return errorElements.map(el => el.textContent).join(', ');} """)
    print(f'Found error message: {error_text}' if error_text else 'No error messages found on the page')
