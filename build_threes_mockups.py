import calendar, re, sys
src = open("index.html", encoding="utf-8").read()
start = src.index('<section id="registry"'); end = src.index('</section>', start) + len('</section>')

def head(): return '<h2 class="threes-title">Good things come in threes</h2>'

A = f'''<section id="threes" class="threes threes-a" aria-label="Good things come in threes">
    {head()}
    <div class="a-row">
      <svg class="a-line h" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path class="solid" d="M0 50 C 100 8, 170 94, 260 50 S 420 4, 500 50 S 680 96, 760 50 S 900 6, 1000 50" vector-effect="non-scaling-stroke"/><path d="M0 55 C 110 95, 180 14, 270 56 S 430 90, 510 56 S 690 12, 770 54 S 910 92, 1000 54" vector-effect="non-scaling-stroke"/></svg>
      <svg class="a-line v" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true"><path class="solid" d="M50 0 C 8 120, 92 220, 50 330 S 8 520, 50 640 S 92 800, 50 1000" vector-effect="non-scaling-stroke"/><path d="M54 0 C 96 130, 14 230, 54 340 S 96 530, 54 650 S 14 810, 54 1000" vector-effect="non-scaling-stroke"/></svg>
      <figure class="a-med sun"><div class="a-disc"><img src="images/threes/threes-sun.webp" alt=""><span class="a-num" aria-hidden="true">3</span></div><figcaption><b>July 3</b><small>Shubh’s birthday</small></figcaption></figure>
      <figure class="a-med bloom"><div class="a-disc"><img src="images/story/ranunculus-cut.webp" alt=""><span class="a-num" aria-hidden="true">3</span></div><figcaption><b>September 3</b><small>Avanti’s birthday</small></figcaption></figure>
      <figure class="a-med tree"><div class="a-disc"><img src="images/event-art/ceiba-nosteps.webp" alt=""><span class="a-num" aria-hidden="true">3</span></div><figcaption><b>April 3</b><small>Our wedding day</small></figcaption></figure>
    </div>
    <p class="threes-copy">Shubh’s birthday, Avanti’s birthday and our wedding day all land on the 3rd. Pure coincidence! We planned this on short notice and never got to pick a date, so we’re calling it a happy sign.</p>
  </section>'''

B = f'''<section id="threes" class="threes threes-b" aria-label="Good things come in threes">
    <div class="b-wrap">
      <div class="b-art" aria-hidden="true"><span class="b-three">3</span><img class="b-branch" src="images/threes/threes-branch.webp" alt=""></div>
      <div class="b-text">
        {head()}
        <ul class="b-dates">
          <li><span class="d">July 3</span><span class="w">Shubh</span></li>
          <li><span class="d">September 3</span><span class="w">Avanti</span></li>
          <li><span class="d">April 3</span><span class="w">Our wedding</span></li>
        </ul>
        <p class="threes-copy">We had no time, and no luxury, to choose a date. It turned out to be the 3rd all on its own, which makes it a very happy coincidence.</p>
      </div>
    </div>
  </section>'''

def cal(month, year, color, tilt, rot, cap):
    c = calendar.Calendar(firstweekday=6)
    days = ''.join(f'<i>{d}</i>' for d in 'SMTWTFS')
    for d in c.itermonthdays(year, month):
        if d == 0: days += '<span></span>'
        elif d == 3: days += f'<span class="on">3<img src="images/threes/threes-ring.webp" alt="" style="--r:{rot}deg"></span>'
        else: days += f'<span>{d}</span>'
    name = calendar.month_name[month]
    return f'''<figure class="c-cal"><div class="c-page" style="--c:{color};--tilt:{tilt}deg"><div class="c-head">{name}<small>{year}</small></div><div class="c-grid">{days}</div></div><figcaption>{cap}</figcaption></figure>'''

C = f'''<section id="threes" class="threes threes-c" aria-label="Good things come in threes">
    {head()}
    <div class="c-row">
      {cal(7,2027,"#bc7561",-2.2,-8,"Shubh’s birthday")}
      {cal(9,2027,"#646740",1.4,20,"Avanti’s birthday")}
      {cal(4,2027,"#8c5748",-1.2,-30,"Our wedding day")}
    </div>
    <p class="threes-copy">Shubh’s birthday, Avanti’s birthday and our wedding day all land on the 3rd. We planned this in a hurry and never got to choose a date, so we’ll call it a happy coincidence.</p>
  </section>'''


BEADS = open("threes-beads.svg", encoding="utf-8").read().strip()
def med(cls, img, alt, date, label):
    return f'''<figure class="a-med {cls}"><div class="a-disc">{BEADS}<img class="ill" src="images/threes/{img}" alt="{alt}"></div><figcaption><b>{date}</b><small>{label}</small></figcaption></figure>'''
A2 = A.replace("threes threes-a", "threes threes-a threes-a2")
import re as _re
A2 = _re.sub(r'<figure class="a-med sun">.*?</figure>', lambda m: med("mango", "v2-mango.webp", "Painted mango branch", "July 3", "Shubh’s birthday"), A2, flags=_re.S)
A2 = _re.sub(r'<figure class="a-med bloom">.*?</figure>', lambda m: med("aster", "v2-aster.webp", "Painted asters", "September 3", "Avanti’s birthday"), A2, flags=_re.S)
A2 = _re.sub(r'<figure class="a-med tree">.*?</figure>', lambda m: med("birds", "v2-hummingbirds.webp", "Painted hummingbirds over plumeria", "April 3", "Our wedding day"), A2, flags=_re.S)

for k, s in (("a", A), ("b", B), ("c", C), ("a-v2", A2)):
    out = src[:start] + s + src[end:]
    out = out.replace('<link rel="stylesheet" href="styles.css', '<link rel="stylesheet" href="threes.css">\n  <link rel="stylesheet" href="styles.css', 1) if False else out
    out = re.sub(r'(<link[^>]*href="styles\.css[^"]*"[^>]*>)', r'\1\n  <link rel="stylesheet" href="threes.css">', out, count=1)
    open(f"mockup-option-{k}.html", "w", encoding="utf-8").write(out)
    print(k, "threes.css" in out)
