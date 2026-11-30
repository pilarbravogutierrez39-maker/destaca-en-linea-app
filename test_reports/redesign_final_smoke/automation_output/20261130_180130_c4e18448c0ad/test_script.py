async def run_test(page, output_dir, page_url):
    try:
     import sys
     sys.path.insert(0,'/app/tests')
     from redesign_ui_checks import run
     await run(page)
    except Exception as e: print('FAIL saved smoke execution',repr(e))
