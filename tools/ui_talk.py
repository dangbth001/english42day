import subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8124','-d','/home/user/english42day'],stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL);time.sleep(1)
def mic(id):subprocess.run(f'ffmpeg -v error -y -i /home/user/english42day/a/{id}.mp3 -af "adelay=700,apad=pad_dur=4" -ar 48000 -ac 1 /tmp/mic3.wav',shell=True,check=True)
try:
 with sync_playwright() as p:
  mic('0d1');b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=/tmp/mic3.wav'])
  c=b.new_context(viewport=dict(width=375,height=740),device_scale_factor=1.5,has_touch=True,is_mobile=True);g=c.new_page();S=lambda n:g.screenshot(path=f'/tmp/f{n}.png')
  g.on('console',lambda m:print('LOG',m.text));g.on('pageerror',lambda e:print('PAGEERR',e))
  g.goto('http://localhost:8124/');g.wait_for_selector('#judge',state='hidden',timeout=60000);S(1)
  g.click('[data-do="talk:0"]');S(2);g.click('[data-do=talkPlay]');g.wait_for_selector('.b.on');g.wait_for_timeout(3500);print('line lit',g.evaluate("[...document.querySelectorAll('.b')].findIndex(b=>b.classList.contains('on'))"))
  g.click('[data-do="talkPick:0"]');g.click('[data-do=talkText]');S(3)
  g.click('[data-do=roleA]');g.wait_for_selector('[data-do=roleRec]',timeout=15000);S(4);g.click('[data-do=roleRec]');g.wait_for_selector('.b .num',timeout=30000);print('role score',g.inner_text('.b .num'));S(5)
  n=0
  while g.query_selector('[data-do=swap]') is None and n<12:g.click('[data-do=roleNext]');n+=1
  S(6);g.click('[data-quit]');print(g.inner_text('.t-talk').replace('\n',' '))
  g.click('[data-do="chunk:0"]');S(7);g.click('[data-quit]')
  g.click('[data-do="shadow:0"]');g.click('[data-do=shToggle]');g.wait_for_timeout(1500);S(8);g.wait_for_function("document.querySelector('#phase').textContent.includes('Lần 2')",timeout=25000);g.click('[data-do="shGo:1"]');g.wait_for_timeout(900);print('shadow',g.inner_text('#phase'),g.inner_text('.bub')[:20].replace('\n',' '));g.click('[data-quit]')
  g.click('[data-tab=read]');S(9);g.click('[data-do="read:8"]');g.click('[data-do=rdVi]');g.click('[data-do="rdPick:0.1"]');g.evaluate('scrollTo(0,0)');g.click('[data-do=rdToggle]');g.wait_for_timeout(9000);print('read',g.inner_text('#hint'));S(10);g.evaluate('scrollTo(0,1e5)');g.wait_for_timeout(200);S(11)
  print('overflow',g.evaluate("document.documentElement.scrollWidth-innerWidth"));b.close()
finally:srv.kill()
