async def run_test(page, output_dir, page_url):
    import json
    from urllib.parse import urlsplit
    base = '{0.scheme}://{0.netloc}'.format(urlsplit(page.url))
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    try:
        await page.context.clear_cookies()
        await page.add_init_script("localStorage.setItem('chatbot_opened','true');window.__keyListeners=new Set();const add=document.addEventListener.bind(document),remove=document.removeEventListener.bind(document);document.addEventListener=(t,f,o)=>{if(t==='keydown')window.__keyListeners.add(f);return add(t,f,o)};document.removeEventListener=(t,f,o)=>{if(t==='keydown')window.__keyListeners.delete(f);return remove(t,f,o)}")
        await page.set_viewport_size({'width':390,'height':844})
        await page.goto(base)
        await page.get_by_test_id('hero-title').wait_for()
        await page.get_by_test_id('chatbot-toggle-btn').click(force=True)
        await page.get_by_test_id('cookie-banner').wait_for()
        state=await page.get_by_test_id('chatbot-widget').evaluate('(e)=>({v:getComputedStyle(e).visibility,p:getComputedStyle(e).pointerEvents})')
        assert state=={'v':'hidden','p':'none'},state
        await page.get_by_test_id('cookie-reject-button').click(force=True)
        await page.get_by_test_id('cookie-banner').wait_for(state='detached')
        await page.get_by_test_id('chatbot-input').fill('TEST_unsent_draft')
        original=await page.get_by_test_id('chatbot-message-0').inner_text()
        consent=await page.evaluate("JSON.parse(document.cookie.split('; ').find(x=>x.startsWith('cookie_consent=')).split('=').slice(1).join('='))")
        assert consent['necessary'] and not consent['analytics'] and not consent['marketing']
        print('PASS cookies reject: chat hidden/noninteractive under banner; same open chat usable after dismissal')
        subtitle=await page.get_by_test_id('chatbot-subtitle').evaluate('(e)=>({color:getComputedStyle(e).color,bg:getComputedStyle(e.closest(".brand-chat-header")).backgroundColor})')
        assert subtitle=={'color':'rgb(255, 255, 255)','bg':'rgb(7, 24, 39)'},subtitle
        print('PASS dark header subtitle',subtitle)
        for width in [320,390,768]:
            await page.set_viewport_size({'width':width,'height':844 if width<768 else 1024})
            await page.evaluate('window.scrollTo(0,0)')
            count=await page.evaluate('window.__keyListeners.size')
            await page.get_by_test_id('mobile-menu-toggle').click(force=True)
            await page.get_by_test_id('mobile-menu').wait_for()
            await page.wait_for_timeout(250)
            assert await page.get_by_test_id('chatbot-widget').evaluate('(e)=>getComputedStyle(e).visibility')=='hidden'
            assert await page.evaluate('window.__keyListeners.size')==count+1
            if width==390:
                await page.screenshot(path='/app/test_reports/iteration15_menu_cookies/automation_output/20261130_180826_11be5c066c25/mobile-menu.jpeg', type="jpeg", quality=40, full_page=False)
            await page.keyboard.press('Escape')
            await page.get_by_test_id('mobile-menu').wait_for(state='detached')
            assert await page.get_by_test_id('mobile-menu-toggle').evaluate('(e)=>document.activeElement===e')
            assert await page.evaluate('window.__keyListeners.size')==count
            assert await page.get_by_test_id('chatbot-input').input_value()=='TEST_unsent_draft'
            assert await page.get_by_test_id('chatbot-message-0').inner_text()==original
            await page.get_by_test_id('mobile-menu-toggle').click(force=True)
            await page.get_by_test_id('mobile-menu-toggle').click(force=True)
            await page.get_by_test_id('mobile-menu').wait_for(state='detached')
            await page.get_by_test_id('mobile-menu-toggle').click(force=True)
            await page.get_by_test_id('mobile-nav-faq-btn').click(force=True)
            await page.get_by_test_id('mobile-menu').wait_for(state='detached')
            await page.wait_for_timeout(500)
            assert await page.get_by_test_id('chatbot-widget').evaluate('(e)=>getComputedStyle(e).visibility')=='visible'
            print('PASS menu',width,'Escape/focus, listener cleanup, toggle/anchor close, chat draft/message preserved')
        await page.get_by_test_id('chatbot-close-btn').click(force=True)
        await page.evaluate('window.scrollTo(0,0)')
        await page.get_by_test_id('mobile-menu-toggle').click(force=True)
        await page.get_by_test_id('mobile-nav-blog-btn').click(force=True)
        await page.wait_for_url('**/blog')
        assert await page.get_by_test_id('mobile-menu').count()==0
        print('PASS mobile blog link navigates and closes menu')
    except Exception as e:
        print('FAIL menu/cookie reject flow',repr(e))
    for mode in ['accept','custom']:
        try:
            await page.context.clear_cookies()
            await page.goto(base)
            await page.get_by_test_id('cookie-banner').wait_for()
            await page.get_by_test_id('chatbot-toggle-btn').click(force=True)
            # Hidden toggle cannot be a real target: open state was exercised in the reject test above.
            if mode=='accept':
                await page.get_by_test_id('cookie-accept-button').click(force=True)
            else:
                await page.get_by_test_id('cookie-configure-button').click(force=True)
                assert await page.get_by_test_id('cookie-toggle-necessary').is_disabled()
                await page.get_by_test_id('cookie-toggle-analytics').click(force=True)
                await page.get_by_test_id('cookie-save-button').click(force=True)
            await page.get_by_test_id('cookie-banner').wait_for(state='detached')
            consent=await page.evaluate("JSON.parse(document.cookie.split('; ').find(x=>x.startsWith('cookie_consent=')).split('=').slice(1).join('='))")
            assert consent['necessary'] and consent['analytics'] and consent['marketing']==(mode=='accept'),consent
            assert await page.get_by_test_id('chatbot-widget').evaluate('(e)=>getComputedStyle(e).visibility')=='visible'
            await page.get_by_test_id('chatbot-toggle-btn').click(force=True)
            if not await page.get_by_test_id('chatbot-input').is_visible():
                await page.get_by_test_id('chatbot-toggle-btn').click(force=True)
            await page.get_by_test_id('chatbot-input').fill('TEST_unsent_'+mode)
            print('PASS cookie',mode,'correct preferences; chat usable after dismissal')
        except Exception as e:
            print('FAIL cookie',mode,repr(e))
    print('PAGE ERRORS',errors)
    error_text=await page.evaluate("""() => {const errorElements = Array.from(document.querySelectorAll('.error, [class*="error"], [id*="error"]'));return errorElements.map(el => el.textContent).join(', ');} """)
    print(f'Found error message: {error_text}' if error_text else 'No error messages found on the page')
