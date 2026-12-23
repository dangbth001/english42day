import sys,subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8123','-d','/home/user/english42day'],stderr=subprocess.DEVNULL);time.sleep(1)
try:
 with sync_playwright() as p:
  # clip played into the fake microphone: first sentence, silence after
  subprocess.run('ffmpeg -v error -y -i /home/user/english42day/a/0l0.mp3 -af "adelay=700,apad=pad_dur=4" -ar 48000 -ac 1 /tmp/mic.wav',shell=True,check=True)
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=/tmp/mic.wav'])
  i=b.new_page(viewport=dict(width=512,height=512));i.goto('file:///tmp/icon.html');i.screenshot(path='/home/user/english42day/icon-meo.png');i.close()
  c=b.new_context(viewport=dict(width=390,height=844),device_scale_factor=1.5,has_touch=True,is_mobile=True);g=c.new_page()
  g.on('console',lambda m:print('LOG',m.text));g.on('pageerror',lambda e:print('PAGEERR',e))
  g.goto('http://localhost:8123/');g.wait_for_selector('#judge',state='hidden',timeout=60000);g.screenshot(path='/tmp/s1.png');g.screenshot(path='/tmp/full.png',full_page=True)
  g.click('[data-go]');g.screenshot(path='/tmp/s2.png')
  def rec():
    g.click('[data-rec]');g.wait_for_selector('[data-mine]',timeout=30000);print(g.inner_text('.mid').replace('\n',' | '),'||',g.inner_text('#hint'))
  t=time.time();rec();print('sec',time.time()-t);g.screenshot(path='/tmp/s3.png')
  g.click('[data-next]');rec();g.screenshot(path='/tmp/s4.png')  # wrong sentence
  for _ in range(5):g.click('[data-next]')
  g.screenshot(path='/tmp/s5.png')
  for _ in range(5):g.click('[data-next]')
  g.screenshot(path='/tmp/s6.png');rec()
  for _ in range(6):g.click('[data-next]')
  g.screenshot(path='/tmp/s7.png');g.click('[data-quit]');g.click('[data-tab=book]');g.screenshot(path='/tmp/s8.png')
  print(g.evaluate("localStorage.e42")); print('overflow',g.evaluate("document.documentElement.scrollWidth-innerWidth"))
  g.wait_for_timeout(1500);c.set_offline(True);g.reload();g.wait_for_selector('#judge',state='hidden',timeout=30000);print('offline ok')
  c2=b.new_context(viewport=dict(width=375,height=667),color_scheme='dark');q=c2.new_page();q.goto('http://localhost:8123/');q.wait_for_selector('#judge',state='hidden',timeout=60000);q.screenshot(path='/tmp/d1.png');q.click('[data-go]');q.click('[data-next]');q.click('[data-next]');q.click('[data-next]');q.click('[data-next]');q.screenshot(path='/tmp/d2.png');b.close()
finally:srv.kill()
