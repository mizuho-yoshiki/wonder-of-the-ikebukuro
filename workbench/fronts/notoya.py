"""Notoya · Nishi-Ikebukuro 1-19-7.

Axes are the measured short side facing Azalea and the station frontage.
Reference for the street envelope: Oasis 59362, Toshima 043 and exit 10.
The serving line, equipment and upstairs seating are a working interpretation.
"""
from math import pi, sin, cos, tan, sqrt
from model import (
    O, add, faces6, source, sign, box, rod, turn, pane, bar, letters, instance, section, shade, path
)
from architecture import (
    H, W, frame, day, warm, steel, light, plaque, window, entry,
    framed, wall, plinth, staff, vent, drainage, shutter,
)
from service_tools import receipt, pinpad, handled_trays
from fittings import cup_stack, stool

E, L = frame(1)
join = tan(E.a / 2)
iron = 0x342F31
nickel = 0x847E72
red = 0xB62129
frieze = 0x473332
black = 0x292829
white = 0xECE7DA
umber = 0x563529
gold = 0xFFB720
mid = 0x9F9A91


def belt(f, l, r, y, t, bottom, top, c, mat="Iron", drop=0):
    """Mitre all returns, including the pitched awning and its drip edge."""
    coords = []
    for z in [bottom, top]:
        for a, depth in ((l, y), (r, y), (r, y+t), (l, y+t)):
            dx = -depth * join if f is O and a == W else depth*join if f is E and a == 0 else 0
            coords.append(f(a+dx, depth, z + (depth-y)*drop/t))
    add(mat, c, coords, faces6)


def shell(f, width):
    for j in range(4):
        z = 7.48 + j * 3.30
        belt(f,0,width,-.025,.26,z,z+.916,0x98938D,"Wall")
        for rise, depth, h in [(0,.186,.116),(.234,.137,.056),(.799,.181,.127)]:
            belt(f,0,width,-depth,depth+.032,z+rise,z+rise+h,iron if rise!=.234 else steel)
        if j < 3:
            spans=4 if f is O else 9
            # Real reveals in front of the glazing, a separate level of blinds behind it.
            for i in range(spans):
                a=width*i/spans
                w=width/spans
                wall(f,a,a+w,[0x8E9291,0x57636B,0x8D8980,0x424A52,0x343338][(j*2+i)%5],
                     z+.895,z+3.32,.43,.06)
                if j==0 or j==2:
                    sign(f,"guide" if j==0 else "upper",a+w*.5,.206,z+1.98,w-.106,.59)
                elif i%3:
                    for k in range(7 + i%3):
                        box(f,"Iron",0xBDBAB3,a+.5*w,.25,z+3.22-k*.151,w-.043,.027,.133)
                if i:
                    box(f,"Iron",iron,a,.123,z+2.105,.079,.274,2.38)
            window(f,.095,width-.094,spans,.071,z+.915,z+3.258,iron,glass=0x939EAA,slim=.038)
        else:
            belt(f,0,width,.061,.131,z+.89,H,0x565054)
            n=6 if f is O else 14
            for i in range(n):
                box(f,"Wall",0x9E9890,(i+.5)*width/n,.029,(H+z+.91)/2,width/n-.053,.057,H-z-1.01)
    belt(f,0,width,-.119,.322,H-.139,H,iron)
    for x in [.075,width-.075]:
        box(f,"Iron",iron,x,.016,(H+7.07)/2,.151,.303,H-7.07)
    for x in [.19,width-.184]:
        box(f,"Iron",0x787374,x,-.07,(H+7.4)/2,.038,.147,H-7.4)


section("01   Double-height shop under ribbon windows")
shell(O,W)
shell(E,L)
# A solid return, its building directory and the office entrance are distinct from the restaurant.
R=10.55
for i in range(3):
    x=R+(L-R)*i/3
    wall(E,x,x+(L-R)/3-.012,0xC2BFB4,2.82,7.49,0,.24)
    framed(E,x+(L-R)/6,-.062,5.577,1.81,2.63,0x333942,0x635D57,.059)
    for j in [-1,1]:
        box(E,"Iron",mid,x+(L-R)/6+j*.287,-.108,5.574,.046,.092,2.583)
    vent(E,x+.94,-.01,7.14,1.45,.4,6)
wall(E,R,R+.39,0x9F998E,-.22,3.14,.001,.3)
wall(E,R+.39,L-.562,0x77736A,-.2,3.062,1.10,.14)
for x in [R+.41,13.85,L-.596]:
    wall(E,x-.107,x+.112,0xA29F97,-.201,3.102,-.033,1.303)
wall(E,R+.514,13.744,0x3F4440,-.177,.062,-.11,1.311)
entry(E,11.724,13.64,.78,2.887,iron,False)
wall(E,R+.52,11.723,iron,-.158,2.9,.163,.9)
plaque(E,"offices",11.173,.037,1.483,.788,1.61,d=.129)
wall(E,L-.674,L-.012,0x918C83,-.2,3.102,.001,.178)
shutter(E,13.992,L-.714,.181,2.826,0x746F66)
plaque(E,"notoya",12.355,-.151,3.364,2.473,.48,"Lit",iron,.156)
box(E,"Wall",0xC0BFB6,12.303,.522,2.889,2.892,1.272,.088)
light(E,12.468,.26,2.832,32)
drainage(E,L-.135,-.089,7.63,.049)

section("02   Continuous red canopy, folded signs and blade letters")
for f,end in [(O,W),(E,R)]:
    belt(f,0,end,-.037,.22,2.578,4.038,black)
    belt(f,0,end,-.115,.17,2.749,3.919,frieze,"Wall")
    for j in range(13):
        belt(f,0,end,-.16,.056,2.756+.086*j,2.805+.086*j,(0x693D33,0x745044,0x593A31)[j%3],"Iron")
    for z in [2.685,3.897]:
        belt(f,0,end,-.198,.209,z,z+.086,0xAEA99E)
    belt(f,0,end,-.781,.902,2.348,2.404,0x791C22,"Cotton",.271)
    belt(f,0,end,-.791,.057,2.225,2.371,red,"Cotton")
    belt(f,0,end,-.79,.811,2.195,2.239,0x6D5240)
    for j in range(int(end)):
        x=(j+.5)*end/int(end)
        light(f,x,-.43,2.19,0,warm,.049)
        bar(f,"Iron",0x66483E,(x,-.02,2.626),(x,-.727,2.381),.024)
        if j%2:
            bar(f,"Iron",nickel,(x,-.184,2.742),(x,-.531,2.842),.043)
            box(f,"Iron",0x403A37,x,-.552,2.841,.156,.173,.104,.008,-.401)
            pane(f.at(x,-.466,pi),"Glow",warm,0,0,2.81,.111,.053)
    belt(f,0,end,.039,.107,3.967,4.142,0x69483B)
    belt(f,0,end,-.021,.212,7.142,7.483,0x705C50)
    window(f,.167,end-.161,5 if f is O else 7,.132,4.132,7.193,0x403833,rail=4.695,glass=0xBECAC5)
    for x in [.083,end-.082]:
        box(f,"Iron",iron,x,.026,5.63,.177,.286,3.216)
    for x in ([.54,W-.672] if f is O else [.676,R-.635]):
        plaque(f,"seats",x,.053,4.818,.842,.958,"Print",iron,.043)
# Raised double arches, following the photographed locations and thickness.
def arches(f,x,y,z,s):
    for side in [-1,1]:
        for j in range(15):
            a=j*pi/15
            b=(j+1)*pi/15
            def v(angle,outer,d):
                return f(x+s*(side*.252+(.204+.093*outer)*cos(angle)),
                         y+s*d,z+s*(-.429+(.758+.092*outer)*sin(angle)))
            # use winding of a vertically extruded wedge
            coords=[v(angle,o,d) for d in [0,-.079] for angle,o in [(a,0),(a,1),(b,1),(b,0)]]
            add("Letter",gold,coords,faces6)


belt(E,0,1.98,-.229,.091,2.711,3.935,red)
arches(E,.88,-.231,3.318,1.095)
arches(O,3.706,-.158,3.345,1.153)
box(E,"Iron",0x302E2F,5.322,-.185,3.312,6.667,.099,1.148)
letters(E,"McDonald’s",5.315,-.255,3.326,5.955,.706,0xFFF3DF,.083)
section("03   Black corner, two glazed doors and building return")
# Clipped floor and ceiling. The projecting corner is convex, not a
# second rectangular box poking through the windows on the other face.
def slab(z,h,c):
    coords=[(.162,.014),(W,.014),E(R,.014)[:2],E(R,6.11)[:2],(.359,10.25)]
    coords=[O(x,y,w) for w in (z,z+h) for x,y in coords]
    faces=[(4,3,2,1,0),(5,6,7,8,9)]+[(i,(i+1)%5,5+(i+1)%5,5+i) for i in range(5)]
    add("Wall",c,coords,faces)


slab(-.204,.269,0x9E8472)
slab(2.755,.37,0x5E4C3C)
slab(3.687,.353,0x796455)
slab(7.064,.277,0x483831)
wall(O.at(.349,0,pi/2),0,10.26,0xA27D59,.057,7.085,.001,.21,"Oak")
wall(E.at(R,0,pi/2),0,6.11,0x6E5341,.055,7.282)
wall(E,0,R,0x75513B,4.034,7.13,3.16,.16,"Oak")
wall(E,.53,R,0xACA39C,.041,2.77,5.98,.16,"Wall")
wall(O,.138,.418,black,-.201,2.77,.029,.192)
wall(O,1.928,3.35,black,-.201,2.77,.029,.192)
wall(O,.367,1.974,black,2.411,2.776,.11,.11)
wall(O,1.991,3.293,red,-.215,2.75,-.144,.237,"Lacquer",.018)
for x in [.193,1.989,3.325,5.61,6.572,W-.094]:
    box(O,"Iron",iron,x,.013,1.389,.159,.304,2.797)
window(O,3.385,5.552,2,.119,.071,2.715,iron,rail=1.057)
for i in range(14):
    x=3.476+i*.15
    if i not in [2,4,7,8,11]: box(O,"Object",white,x,.091,1.176,.101,.012,.018)
window(O,5.66,W-.175,2,.099,.142,2.714,iron,.99)
plaque(O,"ad0",6.077,-.052,1.611,.768,1.101,"Lit",black,.136)
# One black angled jamb wraps onto both elevations.
corner=O.at(W,0,E.a*.5)
box(corner,"Iron",black,0,.013,1.265,.453,.427,2.918,.008)
for f,x in [(O,W-.207),(E,.205)]:
    plaque(f,"24",x,-.252,1.282,.321,.557,"Print",black,.116)
    plaque(f,"seats",x,-.247,.781,.284,.215,"Print",iron,.122)
window(E,.346,1.773,2,.103,.126,2.708,iron,1.01)
entry(E,1.789,4.024,.125,2.753,black,True,film=True)
window(E,4.082,10.339,6,.118,.186,2.717,iron,.74,rail=1.102)
plaque(E,"ad1",5.523,-.061,1.469,.788,1.099,"Lit",iron,.149)
plaque(E,"ad0",9.861,-.056,1.515,.745,1.051,"Lit",iron,.144)
for x in [1.785,4.04,6.226,8.258,10.394]:
    box(E,"Iron",black,x,.056,1.279,.151,.256,2.85,.005)
for a in [2.306,3.459]:
    shade(E,a,.634,.068,.749,.72)
for j in range(4):
    box(E,"Iron",nickel,2.906,.314+j*.15,.069,2.057,.01,.011)
# Narrow side entrance to the stair lobby.
wall(O.at(1.96,.316,pi/2),0,3.68,umber,.061,2.763,0,.093,"Oak")
plaque(O,"stairs",1.154,.05,2.574,1.075,.253,"Lit",black)
entry(O,.426,1.911,.237,2.407,iron,False)
# The first four risers share a solid base and meet a lit fire door.
# Everything beyond it is unverified. Keep the storey slab unbroken.
lo,hi=.347,1.873
for i in range(4):
    t=.594+i*.281
    h=.145*(i+1)
    box(O,"Wall",0x786457,(lo+hi)*.5,t+.1405,.064+h*.5,hi-lo,.281,h)
    box(O,"Iron",0xD7B385,(lo+hi)*.5,t+.002,.064+h-.017,hi-lo,.009,.033)
wall(O,lo,hi,0x7D6855,.061,.644,1.718,.971)
wall(O,.331,1.924,umber,.057,2.773,2.686,.142,"Oak")
wall(O,.45,1.763,iron,.644,2.693,2.606,.08)
box(O,"Iron",0x755744,1.106,2.589,1.637,1.221,.036,1.986,.005)
box(O,"Iron",gold,1.558,2.532,1.649,.028,.051,.337,.005)
for z in [1.521,1.787]:
    rod(O,"Iron",mid,(1.558,2.531,z),(1.558,2.575,z),.012)
for signum,x in [(-1,.435),(1,1.781)]:
    path(O,"Iron",mid,[(x,.413,.916),(x,.594,.916),(x,1.718,1.496),(x,2.502,1.496)],.024)
    for d,z in [(.582,.916),(1.718,1.496),(2.484,1.496)]:
        rod(O,"Iron",mid,(x,d,z),(x+signum*.096,d,z),.012)
light(O,1.102,1.591,2.748,22,day,.085)
box(O,"Oak",0x7E5039,2.713,.72,1.405,1.399,.77,2.69)
# Finish the shop-facing side of the pilaster. Tall freestanding screens on two feet.
plaque(O,"ad1",2.691,-.186,1.401,.691,.969,"Print",red,.045)
for j in range(2):
    g=E.at(7.741+j*.968,.923,pi-.086)
    box(g,"Iron",0x393536,0,0,.089,.634,.547,.047,.012)
    shade(g,0,0,.065,.981,.84)
    for x in [-.121,.121]:
        box(g,"Iron",nickel,x,0,.586,.069,.2,.986,.01)
    box(g,"Lacquer",white,0,0,1.232,.648,.249,1.429,.025)
    box(g,"Iron",0x211C1A,0,-.142,1.435,.573,.052,.947,.022)
    sign(g,"select",0,-.172,1.432,.511,.869,"Lit")
    box(g,"Iron",black,0,-.173,.836,.569,.184,.158,.009)
    receipt(g,-.125,-.222,.918,0,white,pending=False)
    pinpad(g,.138,-.224,.918)
    plaque(g,"kiosk",0,-.144,.649,.539,.085,d=.022)
    plaque(g.at(0,0,pi),"ad"+str(j),0,-.153,1.393,.52,.738,d=.028)

section("04   Pick-up and payment, with a clear lane behind")
# Keep the queue in front of the serving line, the staff aisle at the rear.
for a,b in [(1.787,4.696),(4.696,6.441),(6.441,8.997)]:
    x=(a+b)*.5
    w=b-a
    box(E,"Iron",0x39322D,x,4.224,.143,w-.01,.676,.157)
    box(E,"Oak",0x835332,x,4.19,.579,w-.014,.732,.789)
    shade(E,x,4.083,.065,w+.517,1.084)
    box(E,"Wall",0xDDCCB5,x,4.165,.975,w-.003,.825,.069,.009)
    for i in range(8):
        box(E,"Oak",0xA4734A,a+.059+i*(w-.123)/7,3.818,.574,.036,.014,.703)
    box(E,"Iron",mid,x,3.789,.91,w-.013,.04,.027)
box(E,"Iron",0x342F29,5.312,4.403,2.271,6.697,.137,.619)
for i,x in enumerate([3.131,5.307,7.482]):
    for offset in [-.597,.597]:
        rod(E,"Iron",black,(x+offset,4.368,2.502),(x+offset,4.368,2.762),.023)
    box(E,"Iron",black,x,4.279,2.214,2.156,.115,.829,.014,-.093)
    sign(E,"menu"+str(i),x,4.218,2.221,2.044,.762,"Lit",-.093)
plaque(E,"way",3.142,3.746,.652,1.362,.209,"Lit",umber,.059)
plaque(E,"send",7.212,3.746,.652,1.165,.209,"Lit",umber,.059)
# Two displays per register, payment terminal and separate printer.
for i,x in enumerate([5.563,7.453]):
    g=E.at(x,4.204,0,1.0095)
    box(g,"Iron",black,0,0,.037,.493,.377,.074,.009)
    box(g,"Iron",0x453C37,0,0,.221,.095,.117,.323,.007)
    for j in range(2):
        u=g.at(0,0,pi*j)
        box(u,"Iron",black,0,-.086,.349,.498,.078,.337,.012,.12)
        sign(u,"menu"+str(i+1),0,-.131,.344,.456,.283,"Lit",.12)
    receipt(g,-.425,.031,0,-.043,white,i==1)
    pinpad(g,.384,-.209,0,.21)
    path(g,"Fine",0x302B29,[(.405,-.146,.052),(.426,.031,.019),(.21,.218,.017),(0,.179,.018)],.007)
handled_trays(E,4.329,4.163,1.0095,7,c=0x9F3526)
handled_trays(E,2.213,4.303,1.0095,3,c=0x5A3427)
for x in [3.877,8.623]:
    for k in range(2): cup_stack(E,x,3.937+k*.213,1.0095,5-k,white if k else 0xD97331)
# Leave the recess below the rack open for bags and filled trays.
for i,x in enumerate([2.685,3.184,3.584]):
    g=E.at(x,4.025,.054-i*.045,1.01)
    box(g,"Oak",0xCB9F62,0,0,.132,.233,.148,.264,.001)
    box(g,"Object",0x99724D,0,-.019,.262,.222,.121,.018,.001,.007)
    box(g,"Object",0xDFBF86,0,-.065,.229,.226,.02,.079,.002,.18)
    box(g,"Lacquer",red,0,-.087,.218,.035,.009,.108,.001)
    for u in [-.067,.067]:
        box(g,"Object",0xC2965D,u,-.078,.089,.03,.009,.113)
# Stainless kitchen, divided warming pass, sleeves and beakers.
for i in range(5):
    x=2.857+1.418*i
    box(E,"Iron",0x7C7F7C,x,5.729,.559,1.407,.528,.942)
    box(E,"Iron",0xBBBCBC,x,5.696,1.023,1.409,.648,.066,.006)
    for u in (-.347,.347):
        box(E,"Iron",0x939591,x+u,5.458,.547,.681,.034,.744,.004)
        box(E,"Iron",iron,x+u,5.416,.811,.31,.042,.045,.002)
    if i<3:
        for dx in (-.668,.668):
            box(E,"Iron",steel,x+dx,5.731,1.506,.058,.49,.892)
        for k in range(3):
            z=1.286+k*.254
            box(E,"Iron",steel,x,5.71,z,1.397,.52,.046)
            box(E,"Glow",0xFFDA84,x,5.599,z-.026,1.28,.115,.018)
            for j in range(5):
                if (3*k+2*j+i)%5<=1:continue
                u=x-.46+j*.227
                box(E,"Object",[white,red,0xCE8436][(k+i+j)%3],u,5.605,z-.178,.173,.166,.102,.003)
                box(E,"Object",white,u,5.605,z-.14,.181,.173,.013)
    else:
        box(E,"Iron",iron,x,5.672,1.5,1.144,.488,.889,.018)
        box(E,"Lacquer",red,x,5.416,1.805,1.111,.079,.194,.003)
        for j in range(6):
            u=x-.428+.172*j
            rod(E,"Iron",mid,(u,5.362,1.583),(u,5.362,1.706),.019,8)
            box(E,"Object",[white,red,gold][j%3],u,5.374,1.678,.081,.063,.081,.004)
    vent(E,x,5.956,2.409,1.038,.339,6)
# Equipment on a short side arm. A gap at the end is left for restocking.
g=E.at(9.844,2.984,-pi/2)
box(g,"Oak",0x865B41,0,0,.557,1.711,.516,.981)
box(g,"Wall",white,0,0,1.069,1.781,.564,.049,.005)
for j in range(4):
    cup_stack(g,-.629+.182*j,-.055,1.094,4+j,0xFCFAEF)
handled_trays(g,.519,-.017,1.094,4)
for x in [1.192,3.624,6.138,8.123,9.711]:
    for d in [.493,2.517,5.106]: light(E,x,d,2.751,0,day,.061)
for x in [2.989,7.557]:
    source(E,x,2.817,2.684,(x,3.73,1.054),158,4.64,(1,.866,.724),length=.271)
    source(E,x,4.961,2.703,(x,5.11,.195),132,3.811,(1,.935,.884),length=.29)
for z in [4.06]:
    # A slim timber writing bar behind both elevations. Return starts beyond corner seat.
    for f,lo,hi in [(O,.644,W-.273),(E,1.079,R-.311)]:
        x=(lo+hi)/2
        box(f,"Oak",0xAD8052,x,.467,z+.722,hi-lo,.416,.058,.006)
        n=round((hi-lo)/.706)
        for i in range(n):
            u=lo+(i+.5)*(hi-lo)/n
            if i%2==0:
                box(f,"Iron",nickel,u,.466,z+.321,.047,.31,.678)
                light(f,u,1.203,7.048,0,warm)
            stool(f,u,1.031,z-.021,"diner",0x574C40,0x815038)
        source(f,x,1.641,6.968,(x,.857,4.435),129,hi-lo)
views={
    "front":((14.23,-10.941,1.72),(6.61,1.65,4.064),56),
    "detail":(E(2.153,-1.924,1.59),E(3.216,2.628,1.499),61),
    "proofline":(E(3.973,1.607,1.53),E(5.026,4.269,1.58),62),
}
