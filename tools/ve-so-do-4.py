"""Sơ đồ bổ sung vòng 4: phân khoang cháy, hành lang bên, tầng hầm có gian C1 – C3."""
import json, sys
exec(open(__file__.replace('mkdiag4.py', 'mkdiag.py').replace('ve-so-do-4.py', 've-so-do.py'), encoding='utf-8').read().split("D = {}")[0])
D = {}
HATCH = '<defs><pattern id="{id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line class="hatchl" x1="0" y1="0" x2="0" y2="6"/></pattern></defs>'

# 1. Phân khoang cháy — mặt cắt đứng
G = 200
s = '<svg viewBox="0 0 360 268" class="dg">' + HATCH.format(id='pk1')
s += f'<rect x="0" y="{G}" width="360" height="8" fill="url(#pk1)"/><line class="ground" x1="0" y1="{G}" x2="360" y2="{G}"/>'
s += f'<rect class="w" x="20" y="56" width="320" height="{G-56}"/>'
for y in (92, 128, 164):
    s += f'<rect class="slab" x="20" y="{y}" width="320" height="4"/>'
s += f'<rect class="stair" x="28" y="60" width="18" height="{G-60}"/><rect class="stair" x="314" y="60" width="18" height="{G-60}"/>'
for y in range(68, G, 9):
    s += f'<line class="tread" x1="28" y1="{y}" x2="46" y2="{y}"/><line class="tread" x1="314" y1="{y}" x2="332" y2="{y}"/>'
s += f'<rect class="firewall" x="176" y="52" width="8" height="{G-52}"/>'
s += '<rect class="dleaf" x="177" y="141" width="6" height="21"/>'
s += '<text x="180" y="44" class="b" text-anchor="middle">Tường ngăn cháy loại 1 (REI 150)</text>'
s += '<text x="110" y="80" class="s" text-anchor="middle">Khoang cháy 1</text><text x="250" y="80" class="s" text-anchor="middle">Khoang cháy 2</text>'
s += arrow(120, 154, 240, 154)
s += '<text x="192" y="146" class="s">Sang khoang lân cận</text>'
s += dim(20, 218, 176, 218, 'Diện tích 1 tầng ≤ Phụ lục H', 98, 232)
s += '<text x="8" y="248" class="s">Tường suốt chiều cao nhà (hoặc tới sàn ngăn cháy loại 1); lỗ mở có cửa</text>'
s += '<text x="8" y="260" class="s">ngăn cháy loại 1. ≤ 50 % lối ra của tầng được dẫn sang khoang lân cận.</text>'
s += '</svg>'
D['phan-khoang'] = {'t': 'Phân khoang cháy bằng tường ngăn cháy', 'ref': '4.17, 3.2.4, Bảng 1', 'svg': s,
  'cap': 'Khoang cháy là phần nhà ngăn với phần khác bằng tường ngăn cháy loại 1 (REI 150): xây suốt chiều cao nhà hoặc tới sàn ngăn cháy loại 1, không để cháy lan khi kết cấu phía có cháy sụp đổ (4.17); lỗ mở bảo vệ bằng cửa, van ngăn cháy loại 1. Diện tích một tầng trong phạm vi một khoang cháy theo Phụ lục H. Nhà chia thành các khoang cháy: mỗi tầng có lối ra riêng, cho phép ≤ 50 % số lối ra dẫn sang khoang cháy lân cận (không sang khoang F5) (3.2.4).'}

# 2. Hành lang bên — mặt cắt
G = 196
s = '<svg viewBox="0 0 360 252" class="dg">' + HATCH.format(id='hb1')
s += f'<rect x="0" y="{G}" width="360" height="8" fill="url(#hb1)"/>'
s += f'<rect class="w" x="24" y="44" width="176" height="{G-44}"/>'
for y in (40, 90, 140):
    s += f'<rect class="slab" x="20" y="{y}" width="240" height="4"/>'
s += '<line class="wallthick" x1="200" y1="44" x2="200" y2="196"/>'
for y in (60, 110, 160):
    s += f'<rect class="gap" x="197" y="{y}" width="6" height="26" fill="var(--panel)"/><rect class="dleaf" x="198" y="{y}" width="4" height="26"/>'
    s += f'<text x="112" y="{y+18}" class="s" text-anchor="middle">Căn hộ / gian phòng</text>'
for y in (90, 140):
    s += f'<rect class="solid" x="254" y="{y-16}" width="6" height="16"/>'
s += f'<rect class="solid" x="254" y="24" width="6" height="16"/>'
for y in (60, 110, 160):
    s += f'<path class="wind" d="M352 {y} C330 {y-6} 300 {y+6} 266 {y}"/>'
s += dim(272, 124, 272, 94, '', 0, 0) + '<text x="278" y="113" class="s dimt">≥ 1,2 m</text>'
s += '<text x="230" y="70" class="s" text-anchor="middle">Hành</text><text x="230" y="82" class="s" text-anchor="middle">lang bên</text>'
s += '<text x="300" y="138" class="s" text-anchor="middle">Thông gió</text><text x="300" y="150" class="s" text-anchor="middle">ngoài trời</text>'
s += f'<line class="ground" x1="0" y1="{G}" x2="360" y2="{G}"/>'
s += '<text x="8" y="218" class="s">Lỗ mở ≥ 15 % diện tích sàn hành lang (có ngăn cháy với gian phòng)</text>'
s += '<text x="8" y="231" class="s">hoặc ≥ 50 % (không ngăn cháy); mọi điểm cách mép lỗ mở ≤ 9 m.</text>'
s += '<text x="8" y="244" class="s">Nhà cao &lt; 28 m: được dẫn trực tiếp vào cầu thang bộ loại 2.</text>'
s += '</svg>'
D['hanh-lang-ben'] = {'t': 'Hành lang bên thông gió một phía', 'ref': '1.4.24, 3.2.1', 'svg': s,
  'cap': 'Hành lang bên: một phía thông gió với bên ngoài qua lỗ mở khi có cháy; chiều cao thông thủy từ đỉnh tường chắn ở mép hành lang lên trên ≥ 1,2 m. Tổng diện tích lỗ mở ≥ 15 % diện tích sàn hành lang nếu hành lang được ngăn cháy với các gian phòng liền kề, ≥ 50 % nếu không; khoảng cách từ điểm bất kỳ trên hành lang tới mép lỗ mở gần nhất ≤ 9 m (1.4.24). Nhà có chiều cao PCCC dưới 28 m: lối ra từ tầng được dẫn vào hành lang bên đi trực tiếp tới cầu thang bộ loại 2 (3.2.1).'}

# 3. Tầng hầm có gian C1 – C3 — mặt bằng
s = '<svg viewBox="0 0 360 250" class="dg">'
s += '<rect class="fillroom" x="10" y="30" width="290" height="140"/><rect class="corr" x="10" y="95" width="290" height="30"/>'
s += '<line class="wall2" x1="10" y1="30" x2="350" y2="30"/><line class="wall2" x1="10" y1="170" x2="350" y2="170"/><line class="wall2" x1="10" y1="30" x2="10" y2="95"/><line class="wall2" x1="10" y1="125" x2="10" y2="170"/><line class="wall2" x1="350" y1="30" x2="350" y2="170"/>'
for (x0, x1) in ((10, 60), (88, 176), (184, 226), (254, 300)):
    s += f'<rect class="firewall" x="{x0}" y="93" width="{x1-x0}" height="4"/><rect class="firewall" x="{x0}" y="123" width="{x1-x0}" height="4"/>'
for x in (60, 226):
    s += door(x, 95, 28, 'h', into=-1) + door(x, 125, 28, 'h', into=1, flip=True)
s += '<rect class="firewall" x="176" y="30" width="8" height="65"/><rect class="firewall" x="176" y="125" width="8" height="45"/><rect class="dleaf" x="178" y="97" width="4" height="26"/>'
s += '<line class="wall2" x1="300" y1="30" x2="300" y2="95"/><line class="wall2" x1="300" y1="125" x2="300" y2="170"/>'
s += stair(306, 40, 40, 122, n=10, arrow=False)
s += door(10, 97, 26, 'v', into=-1)
s += '<text x="93" y="22" class="s" text-anchor="middle">Phân khoang ≤ 3 000 m²</text><text x="242" y="22" class="s" text-anchor="middle">Phân khoang ≤ 3 000 m²</text>'
s += '<text x="40" y="60" class="s">Gian C1 – C3</text><text x="200" y="60" class="s">Gian C1 – C3</text><text x="40" y="152" class="s">Gian C1 – C3</text><text x="200" y="152" class="s">Gian C1 – C3</text>'
s += dim(140, 95, 140, 125, '', 0, 0) + '<text x="146" y="114" class="s dimt">≥ 2 m</text>'
s += arrow(120, 110, 24, 110) + arrow(196, 110, 296, 110)
s += '<text x="326" y="182" class="s" text-anchor="middle">Thang N</text><text x="14" y="186" class="s">Ra ngoài</text>'
s += '<text x="8" y="204" class="s">Phân khoang bằng vách ngăn cháy loại 1, có bảo vệ chống khói; sàn</text>'
s += '<text x="8" y="217" class="s">tầng trên ≥ sàn ngăn cháy loại 3. Gian C1 – C3 ngăn với hành lang</text>'
s += '<text x="8" y="230" class="s">bằng vách ngăn cháy loại 1. Hành lang rộng ≥ 2 m dẫn ra ngoài</text>'
s += '<text x="8" y="243" class="s">hoặc qua buồng thang bộ không nhiễm khói.</text>'
s += '</svg>'
D['ham-c'] = {'t': 'Tầng hầm có gian hạng C1 – C3', 'ref': 'A.1.3.5', 'svg': s,
  'cap': 'Tầng hầm có gian hạng C1, C2, C3 (nhà sản xuất, kho): chia phân khoang cháy ≤ 3 000 m² mỗi phân khoang bằng vách ngăn cháy loại 1, có bảo vệ chống khói; sàn tầng phía trên tối thiểu là sàn ngăn cháy loại 3; các gian ngăn với hành lang bằng vách ngăn cháy loại 1; hành lang rộng ≥ 2 m dẫn trực tiếp ra ngoài hoặc qua buồng thang bộ không nhiễm khói (A.1.3.5).'}

json.dump(D, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False)
print(len(D))
