"""Redesign regression: public GETs, auth boundaries, unchanged email templates; no outbound mail or writes."""
import ast
import base64
import os
from pathlib import Path
import subprocess
import sys

import pytest
import requests
from dotenv import load_dotenv

load_dotenv('/app/frontend/.env')
BASE_URL = os.environ['REACT_APP_BACKEND_URL'].rstrip('/')
sys.path.insert(0, '/app/backend')
import email_service as es
import marketing_service as ms


@pytest.mark.parametrize('endpoint,kind', [
    ('/api/health', dict), ('/api/blogs', list),
    ('/api/success-cases', list), ('/api/services', list),
    ('/api/promotions/active', dict), ('/api/site-settings', dict),
])
def test_public_reads(endpoint, kind):
    r = requests.get(BASE_URL + endpoint, timeout=30)
    assert r.status_code == 200, r.text[:200]
    data = r.json()
    assert isinstance(data, kind)
    if endpoint == '/api/health':
        assert data.get('status') in ('ok', 'healthy'), data
    if isinstance(data, list) and data:
        assert isinstance(data[0], dict) and '_id' not in data[0]


@pytest.mark.parametrize('endpoint', ['/api/admin/me', '/api/portal/me', '/api/portal/projects'])
def test_auth_boundary(endpoint):
    r = requests.get(BASE_URL + endpoint, timeout=30)
    assert r.status_code == 401
    assert isinstance(r.json()['detail'], str)


def test_missing_blog():
    r = requests.get(BASE_URL + '/api/blogs/TEST_nonexistent_redesign', timeout=30)
    assert r.status_code == 404
    assert r.json()['detail']


def test_backend_unchanged():
    assert subprocess.check_output(['git', 'diff', '504b13f', '--', 'backend'], cwd='/app') == b''


def test_email_template_source_unchanged():
    # Compare every template/render function AST against the prior email baseline.
    for filename in ['email_service.py', 'marketing_service.py']:
        old = subprocess.check_output(['git', 'show', f'de54d41:backend/{filename}'], cwd='/app').decode()
        new = Path('/app/backend', filename).read_text()
        def templates(source):
            return {n.name: ast.dump(n) for n in ast.parse(source).body
                    if isinstance(n, ast.FunctionDef) and
                    (n.name.startswith('get_') or n.name in ('render_branded_email', 'render_campaign'))}
        assert templates(old) == templates(new)


def test_transactional_dry_run(monkeypatch):
    captured = []
    monkeypatch.setattr(es.resend.Emails, 'send', lambda p: captured.append(p) or {'id':'TEST_dryrun'})
    html = es.get_lead_welcome_template('TEST_Reader')
    result = es.email_service._resend_send('TEST_nobody@example.invalid', 'TEST_subject', html,
        [{'filename':'TEST_guide.pdf','content':b'TEST_PDF'}])
    assert result['success'] is True
    p = captured[0]
    assert p['from'] == 'Destaca en Línea <notificaciones@notificaciones.destacaenlinea.com>'
    assert p['reply_to'] == 'info@destacaenlinea.com'
    assert es.LOGO_URL.endswith('/q28vbdrh_logo_blanco_2000x800.png')
    assert es.LOGO_URL in p['html'] and '#7c3aed' in p['html']
    assert base64.b64decode(p['attachments'][0]['content']) == b'TEST_PDF'


def test_campaign_dry_run(monkeypatch):
    captured = []
    monkeypatch.setattr(ms.resend.Batch, 'send', lambda p, opts: captured.append((p,opts)) or {'data':[{'id':'TEST_batch'}]})
    c = {'id':'TEST_campaign','base_url':BASE_URL,'subject':'TEST_Hola {{nombre}}',
         'title':'TEST_Title','body_html':'<p>TEST_Body</p>','links':[]}
    p = ms._build_payload(c, {'id':'TEST_send','email':'TEST_nobody@example.invalid'},
                          {'nombre':'TEST_Reader','unsub_token':'TEST_unsubscribe'})
    ms._batch_send([p], 'TEST_dryrun')
    assert captured[0][0][0]['from'] == 'Destaca en Línea <notificaciones@notificaciones.destacaenlinea.com>'
    assert p['reply_to'] == 'info@destacaenlinea.com'
    assert es.LOGO_URL in p['html'] and '#7c3aed' in p['html']
    assert p['headers']['List-Unsubscribe-Post'] == 'List-Unsubscribe=One-Click'
    assert '/api/marketing/unsubscribe?t=TEST_unsubscribe&s=TEST_send' in p['headers']['List-Unsubscribe']
    assert captured[0][1]['batch_validation'] == 'permissive'