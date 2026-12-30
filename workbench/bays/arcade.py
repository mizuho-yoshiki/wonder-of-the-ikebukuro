"""Full arcade, stepped entrance and Di PUNTO street face.
The game keeps the original prize machine guides and timed doors. Geometry
below is expressed on those very axes, not a new scale for the cabinet.
"""
from bench import *

bays = [("game","cranes",0), ("cellar","plaza",11),("bank","plaza",-10)]
views = {
    "player": ((-2.68, .78, 1.474), (-4.37,1.58,.888), 34),
    "push": ((-3.05, 1.95, .626), (-4.269,1.789,.388), 50),
    "stair": ((13.008,-2.82,1.474),(13.68,.283,1.212),27),
    "tread": ((-9.678,-2.541,1.33),(-9.394,1.773,.964),32)
}
lamps=[
    ((-1.44, 1.71, 2.721), 133, 2.6),
    ((-3.244, 1.59, 2.267), 79, 2.0),
    ((-3, 5.945, 2.591),115,2.4),
    ((1.117, 1.642, 2.735),133,2.6),
    ((13.393,.42,2.19),41,1.2),
    ((13,-3.609,3.76),831,4.2),
    ((-9.032,-2.398,3.7),686,4.5),
    ((-9.312,2.01,2.59),61,1.9),
]
RUBY=0xbd172e
STEEL=0x94949d
DARK=0x282534

def cabinet(b, active, close):
    for hand in [-1,1]:
        x=hand * .415
        # Raised slot, a chamfered coin guide with a hollow centre, refund
        # button collar and a clip around the payment terminal.
        for side in [-1,1]:
            b.edge(0xc4bec0,x+.278+side*.010,.82,.561,.008,.015,.078,iron)
            b.box(0x646369,x+.31+side*.019,.818,.58,.004,.009,.04,satin,tier=F)
        # Inside of the retrieval mouth. A tilted ramp, recessed channels,
        # pin supports and shadowed clearance below the hinged flap.
        b.box(0x654954,x,.323,.102,.488,.013,.315,satin,tilt=.25)
        b.box(0x928184,x,.283,.303,.488,.012,.158,iron)
        b.box(0x493744,x,.285,.382,.458,.006,.019,satin)
        b.box(0xa0a1a0,x,.573,.445,.487,.019,.086,satin)
        b.box(0x574a54,x,.56,.461,.465,.008,.054,satin)
        for sg in [-1,1]:
            b.box(0x70525e,x+sg*.246,.404,.14,.012,.246,.357,satin)
            b.box(0xddd3c8,x+sg*.242,.423,.35,.012,.251,.092,satin)
            b.box(STEEL,x+sg*.206,.548,.451,.037,.04,.026,iron,tier=F)
            if close:
                b.bar(0x49414e,(x+sg*.213,.576,.457),(x+sg*.213,.576,.491),.013,steel,tier=F)
        if close:
            # Cabinet numbers, recessed fasteners, warning strip and status lights.
            b.edge(0xfcf2d9,x,.626,.412,.153,.073,.016,satin)
            b.ticket((1674,422,368,205),x,.626,.421,.14,.067,kind=ink)
            b.box(BLACK,x+.29,.842,.423,.074,.041,.022,satin)
            for j in range(3):
                b.box([0xdc565d, 0x63e2ac if active else 0x425f57, 0xe7dabe][j],x+.269+.021*j,.842,.436,.013,.017,.007,bulb if active and j==1 else satin,tier=F)
            for sg in [-1,1]:
                b.bar(STEEL,(x+sg*.264,.294,.427),(x+sg*.264,.294,.438),.016,iron,tier=F)
                b.box(DARK,x+sg*.264,.294,.44,.003,.009,.004,tier=F)
                b.box(0x908188,x+.321*sg,.872,.414,.011,.087,.011,satin,tier=F)
    # Return lock and key guide, connecting the two halves in the frame.
    b.box(0x554753,0,.206,.411,.162,.18,.017,iron)
    for x in [-.071,.071]:
        b.box(STEEL,x,.409,.449,.005,.566,.004,iron,tier=F)

def landing(b):
    rail = b.group("Cellar / landing", (0,0,0))
    # One 136 mm step down into shade. Paint the visible seams along the
    # lower edge; all further treads are concealed by the street datum.
    rail.box(0x41383A,1.862,.032,-.686,.629,.03,1.259,satin,tier=E)
    rail.box(0x231f26,1.705,.048,-.686,.315,.002,1.248,satin)
    rail.box(0x695450,2.157,.048,-.686,.026,.004,1.229,iron)
    rail.box(0x897260,2.224,.177,-.686,.067,.012,1.42,iron)
    for x in [2.269,2.311]:
        rail.box(0x3d3025,x,.184,-.698,.019,.004,1.288)
    for z in [-.108,-1.356]:
        rail.bar(BRASS,(2.82,1.022,z),(3.04,1.022,z),.058,satin)
        rail.bar(BRASS,(3.04,1.022,z),(3.04,.929,z),.058,satin)
        for i in range(3):
            x=1.643+i*.568
            rail.disc(0x392f2a,x,[.046,.167,.183][i]+.009,z,.091,.018,iron)
            if i<2:rail.bar(DARK,(x,.293+i*.229,z),(x+.568,.522+i*.229,z),.018)
    # Spring-hinged pavement menu, stowed against the solid pier.
    # Keep 1.08 m of the landing clear in front of the stairs.
    a=b.group("Cellar / folding menu",(3.56,0,.411))
    for x in [-.201,.201]:
        for side in [-1,1]:
            a.bar(0x463333,(x,.032,side*.181),(x,1.002,0),.027)
            a.edge(BLACK,x,.028,side*.181,.044,.056,.052,satin)
        a.bar(0xd3ad77,(x-.019,.974,0),(x+.019,.974,0),.042)
        a.bar(0x766556,(x,.327,-.127),(x,.327,.127),.012)
    a.bar(0x40352f,(-.21,.982,.006),(.21,.982,.006),.03)
    m=a.group("Cellar / menu insert",(0,.595,.094),tilt=-.184)
    m.edge(0x624131,0,0,0,.453,.765,.046,oak)
    m.box(0x262028,0,0,.025,.425,.73,.007,satin)
    m.ticket((527,4,450,86),0,.299,.03,.374,.075,kind=ink)
    m.ticket((866,736,147,275),0,-.03,.03,.385,.558,kind=ink)
    m.box(0xb89765,0,-.36,.035,.454,.024,.043,iron)
    for x in [-.182,.182]:
        m.bar(BRASS,(x,.35,.019),(x,.35,.037),.012)
    for i in range(6):
        rail.box(0x52473d, 3.068,.185,-.11-.018*i,.455,.004,.009)

def lobby(b):
    stairs=b.group("First Nishiike / step edges")
    for j in range(8):
        y=.076+.168*(j+1)
        z=-.747-.272*j
        for k in range(3):
            stairs.box(0x535157,.77,y+.001,z+.114-.013*k,1.262,.003,.007,satin)
        if j%2==0:
            stairs.disc(STEEL,1.409,y+.01,z,.082,.019,iron)
            for x in (.218,1.332):stairs.disc(0xc2b8ae,x,y+.002,z+.101,.019,.004,steel,tier=F)
    stairs.bar(STEEL,(1.41,.975,-.644),(1.41,.975,-.46),.06,satin)
    stairs.bar(STEEL,(1.41,.975,-.46),(1.41,.898,-.46),.06,satin)
    # Separate tactile strips, internal to the stepped recess.
    for j in range(4):
        for k in range(16):
            stairs.disc(0xd0ad56,.309+.062*k,.078,-.549+.053*j,.024,.009,satin,tier=F)
    b.box(0x413f3f,1.945,.078,-3.091,.938,.008,.131,iron)
    for z in (-3.092,-3.047):
        b.box(0x88837f,1.945,.083,z,.938,.003,.008,iron)

def furnish(s,meta):
    if s.key=='game':
        for side,x in enumerate([-4.71,2.21]):
            for j,z in enumerate([-1.37,-3.14,-4.91,-6.68]):
                b=s.group("Prize bank %s-%s"%(side+1,j+1),(x,0,z),(-1 if side else 1)*pi/2)
                cabinet(b,side==0 and j==1,j<2)
    elif s.key=='cellar':landing(s)
    elif s.key=='bank':lobby(s)
