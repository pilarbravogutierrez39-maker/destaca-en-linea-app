async def run_test(page, output_dir, page_url):
    import json
    try:
     await page.set_viewport_size({'width':390,'height':844})
     await page.wait_for_timeout(2700)
     if await page.get_by_test_id('cookie-reject-button').is_visible(): await page.get_by_test_id('cookie-reject-button').click(force=True)
     if not await page.get_by_test_id('chatbot-panel').is_visible(): await page.get_by_test_id('chatbot-toggle-btn').click(force=True)
     sessions=[]
     for msg in ['Hola. Esta es una prueba sin datos personales. ¿Qué servicios ofrece la agencia?','Gracias. ¿También ofrecéis desarrollo web? No deseo enviar datos de contacto.']:
      await page.get_by_test_id('chatbot-input').fill(msg)
      async with page.expect_response(lambda r:'/api/chat' in r.url and r.request.method=='POST',timeout=90000) as pending:
       await page.get_by_test_id('chatbot-send-btn').click(force=True)
      response=await pending.value
      sessions.append(response.request.post_data_json['session_id'])
      data=await response.json()
      print('REAL CHAT',response.status,'email_captured',data.get('email_captured'),'reply',str(data.get('response'))[:300])
      await page.wait_for_timeout(500)
     print('SESSION_REUSE',len(set(sessions))==1)
     print('CHAT RECT',await page.get_by_test_id('chatbot-panel').bounding_box())
     await page.screenshot(path='/app/test_reports/redesign_chat/automation_output/20261130_175106_66551841cf26/chat-mobile.jpeg', type="jpeg", quality=40, full_page=False)
     await page.get_by_test_id('chatbot-close-btn').click(force=True)
     await page.wait_for_timeout(300)
     assert not await page.get_by_test_id('chatbot-panel').is_visible()
     print('PASS real chat two messages and close')
    except Exception as e: print('FAIL real chat',repr(e))
