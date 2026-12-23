import subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8125','-d','/home/user/english42day'],stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL);time.sleep(1)
S='{"done":{"0":"2026-12-23"},"items":{"0l0":{"best":82,"box":1,"day":"2026-12-23","from":0,"last":82,"due":"2026-12-24"}},"sounds":{"h":[2,4],"aɪ":[2,2]},"act":{"talk0":"2026-12-23"}}'
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
  def page(state):
   c=b.new_context(viewport=dict(width=375,height=740),permissions=['clipboard-read','clipboard-write']);g=c.new_page();g.on('pageerror',lambda e:print('PAGEERR',e));bad=[];g.on('response',lambda r:r.status>=400 and print(r.status,r.url))
   if state:g.add_init_script("localStorage.e42||=%r"%state)
   g.goto('http://localhost:8125/');g.click('[data-tab=book]');return g
  g=page(S);g.click('[data-do=copy]');g.wait_for_timeout(200);t=g.evaluate('navigator.clipboard.readText()');print(g.inner_text('#hint'))
  import json
  n=page(None);n.fill('#code','hỏng');n.click('[data-do=restore]');print(n.inner_text('#hint'));n.fill('#code',t);n.click('[data-do=restore]');print(n.inner_text('#hint'),'same',json.loads(n.evaluate('localStorage.e42'))==json.loads(S))
  n.locator('.keep').scroll_into_view_if_needed();n.screenshot(path='/tmp/k.png');print('icon',n.evaluate("Promise.all([...document.querySelectorAll('link[rel*=icon]')].map(l=>fetch(l.href).then(r=>l.rel+r.status)))"),n.evaluate("fetch('manifest.webmanifest').then(r=>r.json()).then(m=>m.icons[0].src)"));b.close()
finally:srv.kill()
