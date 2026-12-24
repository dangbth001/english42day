# đóng hẳn trình duyệt rồi mở lại, dùng cùng hồ sơ, để thử việc nhớ chỗ học
import subprocess,time,shutil,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8126','-d','/home/user/english42day'],stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL);time.sleep(1)
shutil.rmtree('/tmp/prof',ignore_errors=True)
subprocess.run('ffmpeg -v error -y -i /home/user/english42day/a/0l0.mp3 -af "adelay=700,apad=pad_dur=4" -ar 48000 -ac 1 /tmp/mic5.wav',shell=True,check=True)
A=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture=/tmp/mic5.wav']
try:
 with sync_playwright() as p:
  def go():
   c=p.chromium.launch_persistent_context('/tmp/prof',executable_path='/usr/bin/google-chrome',args=A,viewport=dict(width=375,height=740));g=c.pages[0];g.on('pageerror',lambda e:print('PAGEERR',e));g.goto('http://localhost:8126/');g.wait_for_selector('.tiles');return c,g
  bar=lambda g:g.get_attribute('.bar','aria-label')
  c,g=go();g.wait_for_selector('#judge',state='hidden',timeout=60000);print('1',g.inner_text('.go'))
  g.click('[data-go]');g.click('[data-rec]');g.wait_for_selector('[data-mine]',timeout=30000)
  for _ in range(4):g.click('[data-next]')
  print('left at',bar(g));c.close()  # đóng giữa bài, không bấm thoát
  c,g=go();print('2',g.inner_text('.go'),'|',g.inner_text('.again'));g.screenshot(path='/tmp/r1.png');g.click('.go');print('resumed',bar(g));g.click('[data-quit]')
  g.click('[data-do="chunk:0"]');g.click('[data-next]');g.click('[data-next]')
  g.click('[data-quit]');g.click('[data-do="talk:0"]');g.click('[data-do=roleA]');
  for _ in range(3):g.click('[data-do=roleNext]')
  g.click('[data-quit]');g.click('[data-do="shadow:0"]');g.click('[data-do="shGo:1"]');g.click('[data-do="shGo:1"]');g.click('[data-quit]')
  g.click('[data-tab=read]');g.click('[data-do="read:4"]');g.click('[data-do="rdFrom:3"]');g.wait_for_timeout(700)
  g.evaluate("localStorage.removeItem('e42')");c.close()  # mất một nơi lưu, còn nơi kia
  c,g=go();print('3',g.inner_text('.go'),'|',g.inner_text('.tiles').replace('\n',' '));g.screenshot(path='/tmp/r2.png',full_page=True)
  g.click('[data-do="chunk:0"]');print('chunk',bar(g));g.click('[data-quit]');g.click('[data-do="talk:0"]');print('talk',g.inner_text('[data-do=roleOn]'));g.click('[data-do=roleOn]');print(g.locator('.b').count(),'bubbles');g.click('[data-quit]')
  g.click('[data-do="shadow:0"]');print('shadow',bar(g),g.inner_text('#phase'));g.click('[data-quit]');g.click('[data-tab=read]');g.click('[data-do="read:4"]');print('read',g.inner_text('#hint'));g.click('[data-quit]')
  g.click('[data-tab=today]');g.click('.again');print('fresh',bar(g))
  for _ in range(17):g.click('[data-next]')
  g.click('[data-quit]');print('after end',g.inner_text('.go'),g.title(),[k for k in json.loads(g.evaluate('localStorage.e42'))['runs']]);c.close()
finally:srv.kill()
