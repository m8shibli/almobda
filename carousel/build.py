import os
D=os.path.dirname(os.path.abspath(__file__))
A=lambda n: f'file://{D}/assets/{n}'
def pick(*names):
    for n in names:
        if os.path.exists(f'{D}/assets/{n}'): return A(n)
TOTAL=8
IG='<svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>'
CSS=f'''
@font-face{{font-family:T;font-weight:400;src:url(file://{D}/fonts/tajawal-arabic-400-normal.woff2)}}
@font-face{{font-family:T;font-weight:700;src:url(file://{D}/fonts/tajawal-arabic-700-normal.woff2)}}
@font-face{{font-family:T;font-weight:800;src:url(file://{D}/fonts/tajawal-arabic-800-normal.woff2)}}
@font-face{{font-family:T;font-weight:900;src:url(file://{D}/fonts/tajawal-arabic-900-normal.woff2)}}
@font-face{{font-family:T;font-weight:700;unicode-range:U+0000-00FF;src:url(file://{D}/fonts/tajawal-latin-700-normal.woff2)}}
@font-face{{font-family:T;font-weight:800;unicode-range:U+0000-00FF;src:url(file://{D}/fonts/tajawal-latin-800-normal.woff2)}}
@font-face{{font-family:T;font-weight:900;unicode-range:U+0000-00FF;src:url(file://{D}/fonts/tajawal-latin-800-normal.woff2)}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{font-family:T,sans-serif}}
.s{{width:1080px;height:1350px;position:relative;overflow:hidden;direction:rtl}}
.dark{{background:radial-gradient(circle at 80% 10%,#1d4a32 0,#10291c 55%,#0a1a12 100%);color:#f4ead2}}
.light{{background:radial-gradient(circle at 20% 0,#f6edd6 0,#e8d9b8 100%);color:#16301f}}
.s::before{{content:"";position:absolute;inset:0;opacity:.07;background:repeating-linear-gradient(135deg,currentColor 0 2px,transparent 2px 22px)}}
.hd{{position:absolute;top:44px;left:56px;right:56px;display:flex;justify-content:space-between;align-items:center;z-index:5}}
.hd img{{height:96px}}
.handle{{direction:ltr;display:flex;align-items:center;gap:12px;font-weight:800;font-size:34px;letter-spacing:5px;opacity:.95}}
.ft{{position:absolute;bottom:44px;left:56px;right:56px;display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:30px;z-index:5}}
.num{{direction:ltr;letter-spacing:3px;opacity:.85}}
.sw{{display:flex;align-items:center;gap:12px;opacity:.9}}
.body{{position:absolute;inset:170px 70px 120px 70px;display:flex;flex-direction:column;gap:30px;z-index:2}}
.kick{{align-self:flex-start;background:#d4a950;color:#10291c;font-weight:900;font-size:34px;padding:8px 28px;border-radius:40px}}
h1{{font-weight:900;font-size:104px;line-height:1.18}}
h2{{font-weight:900;font-size:84px;line-height:1.2}}
p{{font-weight:500;font-size:44px;line-height:1.55}}
.gold{{color:#d4a950}} .dark .em{{color:#d4a950}} .light .em{{color:#2f6b3f}}
.card{{background:#fbf6e8;padding:16px 16px 16px;border-radius:6px;box-shadow:0 24px 60px rgba(0,0,0,.45);transform:rotate(-2deg)}}
.card img{{width:100%;display:block;object-fit:cover}}
.cap{{color:#2a3d2f;font-weight:700;font-size:28px;text-align:center;padding:12px 0 2px}}
.chips{{display:flex;flex-wrap:wrap;gap:18px}}
.chip{{font-weight:800;font-size:44px;padding:12px 34px;border-radius:50px;border:3px solid currentColor}}
.chip.f{{background:#d4a950;border-color:#d4a950;color:#10291c}}
.big{{font-weight:900;font-size:230px;line-height:1;direction:ltr;text-align:right;color:#d4a950}}
'''
def head(dark=True):
    logo='logo_white.png' if dark else 'logo_black.png'
    return f'<div class="hd"><img src="{A(logo)}"><div class="handle">{IG}<span>BRR7B</span></div></div>'
def foot(i,swipe=True):
    s='<div class="sw">اسحب<svg width="40" height="30" viewBox="0 0 40 30"><path d="M36 15H6M16 5L6 15l10 10" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' if swipe else '<div></div>'
    return f'<div class="ft">{swipe and s or s}<div class="num">{i} / {TOTAL}</div></div>'
def card(img,cap='',h=None,rot=-2):
    st=f'transform:rotate({rot}deg)'
    hh=f'style="height:{h}px"' if h else ''
    return f'<div class="card" style="{st}"><img {hh} src="{img}">'+(f'<div class="cap">{cap}</div>' if cap else '')+'</div>'
dome,hill,vis=A('vid_dome.png'),A('vid_hill.png'),A('vid_visitor.png')
terr=pick('terraces.jpg'); jeb=pick('jebel.jpg')
slides=[]
# 1 hook
slides.append(f'''<div class="s dark">{head()}<div class="body" style="gap:34px;inset:165px 64px 120px">
<div class="kick">هل تعلم؟</div>
<h1>أكبر حديقة نباتية في <span class="em">الجزيرة العربية</span>… موجودة في <span class="em">عُمان</span>!</h1>
{card(dome,'',500,-2)}</div>{foot(1)}</div>''')
# 2 concept
slides.append(f'''<div class="s light">{head(False)}<div class="body">
<div class="kick">المفهوم</div><h2>ما هي الحديقة النباتية؟</h2>
<p>ليست مجرد حديقة للتنزه… بل <b class="em">متحف حيّ للنباتات</b></p>
{card(hill,'',470,2)}
<div class="chips" style="margin-top:14px"><span class="chip f">تُجمَع</span><span class="chip f">تُوثَّق</span><span class="chip f">تُدرَس</span><span class="chip f">تُصان من الانقراض</span></div></div>{foot(2)}</div>''')
# 3 location
slides.append(f'''<div class="s dark">{head()}<div class="body">
<div class="kick">الموقع</div><h2>أين تقع؟</h2>
<p>في <b class="em">الخوض بولاية السيب</b>، على امتداد <b class="em">جبال الحجر</b> في سلطنة عُمان</p>
{card(vis,'الحديقة في حضن جبال الحجر',560,-2)}</div>{foot(3)}</div>''')
# 4 biggest
slides.append(f'''<div class="s light">{head(False)}<div class="body">
<div class="kick">الأكبر</div><h2>الأكبر في شبه الجزيرة العربية</h2>
<p>وواحدة من <b class="em">أكبر حدائق النباتات في العالم</b></p>
{card(dome,'القبة الزجاجية داخل الحديقة',500,2)}</div>{foot(4)}</div>''')
# 5 numbers
slides.append(f'''<div class="s dark">{head()}<div class="body" style="justify-content:center;gap:10px">
<div class="kick">بالأرقام</div>
<div class="big">1457</div><p style="font-size:56px;font-weight:800;margin-top:-10px">نوعًا نباتيًا محليًا</p>
<div style="height:2px;background:#d4a95066;margin:34px 0"></div>
<div class="big" style="font-size:190px">+100</div><p style="font-size:56px;font-weight:800;margin-top:-10px">نوع <span class="em">لا ينمو إلا في عُمان</span></p></div>{foot(5)}</div>''')
# 6 habitats
def row(n,t,d): return f'<div style="display:flex;align-items:center;gap:30px;padding:14px 0;border-bottom:2px solid #16301f33"><div style="width:84px;height:84px;border-radius:50%;background:#16301f;color:#d4a950;font-weight:900;font-size:46px;display:flex;align-items:center;justify-content:center;direction:ltr">{n}</div><div style="font-weight:900;font-size:64px">{t}</div></div>'
if terr:
    mid=card(terr,'مدرجات جبل الأخضر الزراعية',420,-2)
    rows='<div class="chips"><span class="chip f">جبال</span><span class="chip f">صحاري</span><span class="chip f">أودية</span><span class="chip f">غابات</span><span class="chip f">مدرجات زراعية</span></div>'
else:
    mid=''
    rows=''.join(row(i+1,t,'') for i,t in enumerate(['نباتات الجبال','نباتات الصحاري','نباتات الأودية','نباتات الغابات','المدرجات الزراعية']))
slides.append(f'''<div class="s light">{head(False)}<div class="body">
<div class="kick">التنوع</div><h2>نباتات من…</h2>{rows}
<p style="margin-top:10px">كل بيئات عُمان تجدها <b class="em">في مكان واحد</b></p>{mid}</div>{foot(6)}</div>''')
# 7 quote
slides.append(f'''<div class="s dark">{head()}<div class="body" style="justify-content:center">
<div style="border:4px solid #d4a950;border-radius:14px;padding:110px 60px 70px;background:#0d2217;position:relative">
<div style="position:absolute;top:-10px;right:50px;font-size:200px;line-height:1;color:#d4a950;font-weight:900">”</div>
<p style="font-size:54px;line-height:1.7">تُعد سلطنة عُمان موطنًا لتنوع نباتي غني يعكس تنوع بيئاتها الطبيعية من جبال وسهول وصحاري وسواحل.</p>
<p style="font-size:46px;margin-top:26px;color:#d4a950">وقد لعبت النباتات دورًا مهمًا في الحياة العُمانية: في الطب التقليدي، والغذاء، والاستخدامات الحرفية.</p></div>
<p style="font-size:28px;opacity:.7;text-align:center">المصدر: مدونة مسالك ومعالم في عُمان</p></div>{foot(7)}</div>''')
# 8 outro
slides.append(f'''<div class="s light">{head(False)}<div class="body" style="align-items:center;justify-content:center;text-align:center;gap:26px">
<img src="{A('profile.png')}" style="width:330px;height:330px;border-radius:50%;border:10px solid #10291c;box-shadow:0 20px 50px rgba(0,0,0,.3);background:#fff">
<div class="handle" style="font-size:64px;gap:18px;color:#10291c;direction:ltr">{IG.replace('width="38" height="38"','width="70" height="70"')}<span>BRR7B</span></div>
<h2 style="font-size:70px">أعجبك المحتوى؟ لا يفوتك الجديد عن عُمان</h2>
<div class="chips" style="justify-content:center"><span class="chip f">تابِع الحساب</span><span class="chip f">أعجبني</span><span class="chip f">احفظ المنشور</span><span class="chip f">شاركه مع من تحب</span></div>
</div>{foot(8,False)}</div>''')
os.makedirs(f'{D}/out',exist_ok=True)
for i,h in enumerate(slides,1):
    open(f'{D}/out/s{i}.html','w').write(f'<meta charset=utf-8><style>{CSS}</style>{h}')
