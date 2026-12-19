// HINGED ONE-KNOB LEG CLAMP for a single tripod tube (about 23-33mm).
// Body = original front jaw (neck + Hirth lug kept). Swing jaw = original back jaw.
// Left: M5 hinge pin through a body tongue and a 3-position fork on the jaw (pick the hole that suits the tube).
// Right: M6 bolt. Knob bears on the swing jaw (far side from the arm); nut sits in a paddle flush in the body.
// Loosen 2 turns and the bolt, knob and paddle slide out sideways through open slots together.
use <tripod_caddy.scad>
$fn = 48;
M5 = 5.4; M5_AF = 8.3; M6 = 6.5;
PIN_X = -48.5; PIN_Y = 5.5;            // hinge pin (axis Z) in body frame
HOLES = [20.5, 27.1, 33.5];            // fork holes from jaw face: tubes ~23mm, 28mm, 32.5mm
BOLT_X = 42; BOLT_Z = 25;              // knob bolt (axis Y)

STUB_D = 25.0;   // must match the knuckle bore (25mm conduit)
module front_stub() {
    difference() {
        union() {
            translate([0, 12, 25]) cube([74, 24, 50], center = true);
            translate([0, 23.9, 25]) rotate([-90, 0, 0]) cylinder(d1 = 46, d2 = STUB_D, h = 7);
            translate([0, 20, 25]) rotate([-90, 0, 0]) cylinder(d = STUB_D, h = 48, $fn = 96);   // stub y 20..68
        }
        translate([0, 10, -1]) mirror([0, 1, 0]) rotate([0, 0, 45]) cube([24, 24, 52]);           // 10mm V-groove
    }
}
module body() {
    difference() {
        union() {
            front_stub();
            // hinge tongue (mid-height)
            hull() {
                translate([-37.1, 0, 20]) cube([0.1, 24, 10]);
                translate([PIN_X, PIN_Y, 20]) cylinder(r = 5.5, h = 10);
                translate([PIN_X - 5.5, 0, 20]) cube([1, 24, 10]);
            }
            // knob ear
            translate([36.9, 0, BOLT_Z - 9]) cube([11.6, 24, 18]);
        }
        // notch so the fork can swing
        for (z = [[-1, 20.6], [29.4, 51]]) translate([-38, -1, z[0]]) cube([14, 26, z[1] - z[0]]);
        translate([PIN_X, PIN_Y, -1]) cylinder(d = M5, h = 52);
        // bolt slot open to +X
        hull() { translate([BOLT_X, -1, BOLT_Z]) rotate([-90, 0, 0]) cylinder(d = M6, h = 30);
                 translate([60, -1, BOLT_Z]) rotate([-90, 0, 0]) cylinder(d = M6, h = 30); }
        // flush pocket for the nut paddle on the back face, open to +X
        translate([BOLT_X - 7.2, 24 - 7.2, BOLT_Z - 7.2]) cube([30, 7.3, 14.4]);
    }
}

// swing jaw, modelled with its clamping face at y = 0, body side = +Y
module jaw() {
    top = HOLES[2] + 5.5;
    difference() {
        union() {
            translate([0, 0, 0]) leg_clamp_back();            // block y -16..0, V opens +Y
            // fork: two knuckles above and below the tongue
            for (z = [[0, 19.6], [30.4, 50]]) {
                translate([-54, -16, z[0]]) cube([18, 16, z[1] - z[0]]);        // root fused to block
                hull() {
                    translate([-54, -1, z[0]]) cube([11, 1, z[1] - z[0]]);
                    translate([PIN_X, HOLES[2], z[0]]) cylinder(r = 5.5, h = z[1] - z[0]);
                }
            }
            // knob-side ear
            translate([36.9, -16, BOLT_Z - 9]) cube([11.6, 16, 18]);
        }
        for (h = HOLES) translate([PIN_X, h, -1]) cylinder(d = M5, h = 52);
        translate([PIN_X, HOLES[0], -0.01]) cylinder(d = M5_AF / cos(30), h = 4, $fn = 6);   // nut trap, bottom
        hull() { translate([BOLT_X, -20, BOLT_Z]) rotate([-90, 0, 0]) cylinder(d = M6, h = 25);
                 translate([60, -20, BOLT_Z]) rotate([-90, 0, 0]) cylinder(d = M6, h = 25); }
    }
}

module paddle() {   // holds the M6 nut, slides into the jaw recess
    difference() {
        translate([-7, -7, 0]) cube([14, 14, 7]);
        translate([0, 0, -1]) cylinder(d = M6, h = 9);
        translate([0, 0, 3]) cylinder(d = 10.35 / cos(30), h = 5, $fn = 6);
    }
}

P = "body";
if (P == "body")        rotate([90, 0, 0]) body();                     // clamping face down, lug up
if (P == "jaw")         translate([0, 0, 16]) rotate([90, 0, 0]) mirror([0,0,0]) jaw();
if (P == "paddle")      paddle();
if (P == "body_native") body();
