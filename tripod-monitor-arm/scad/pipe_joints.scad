// PIPE-ARM JOINTS v2: the original Hirth joints + short neck + thin end plate + spigots.
// Pipes push OVER the spigots (grip ribs bite the pipe bore). Pipes lie on the bed side in print orientation.
use <tripod_caddy.scad>
$fn = 72;
LUG_D = 38; LUG_THICK = 14; CLEVIS_GAP = 15.6; EAR_TOP = 8;
M6_HEX_AF = 10.35; NECK_D = 20; Z_C = LUG_D / 2;

PIPE_OD  = 34.5;   // UK "32mm" push-fit is ~34.5mm actual OD (BS 5254 / EN 1451)
PIPE_ID  = 30.5;   // ~2mm wall. Print fit_test first and adjust this one number.
SPIG_D   = PIPE_ID - 0.6;   // spigot core, slides in easily
RIB_D    = PIPE_ID + 0.4;   // grip ribs, 0.2mm bite per side
SPIG_L   = 25;              // about an inch of pipe engagement
PITCH    = 35.5;            // pipe centre spacing: 1mm slop between pipes
PLATE_T  = 4;               // end plate the pipe ends butt against
PLATE_X  = 24;              // plate starts this far from the joint centre (clear of mating joint sweep)
ZL       = PIPE_OD / 2;     // lower pipe centre height (pipe sits on the bed line)

function centres(n) = n == 3 ? [[-PITCH/2, ZL], [PITCH/2, ZL], [0, ZL + PITCH * 0.866]]
                             : [[-PITCH/2, ZL], [PITCH/2, ZL]];

module spigot() {   // along +X from x = 0
    rotate([0, 90, 0]) {
        cylinder(d = SPIG_D, h = SPIG_L - 2);
        translate([0, 0, SPIG_L - 2]) cylinder(d1 = SPIG_D, d2 = SPIG_D - 3, h = 2);   // lead-in
        for (a = [0 : 60 : 300]) rotate([0, 0, a])                                       // 6 axial grip ribs
            translate([SPIG_D/2 - 0.6, -0.6, 2]) cube([RIB_D/2 - SPIG_D/2 + 0.6, 1.2, SPIG_L - 6]);
    }
}
module plate_and_spigots(n) {   // plate face at x = PLATE_X, spigots point +X
    translate([PLATE_X, 0, 0]) {
        rotate([90, 0, 90]) linear_extrude(PLATE_T) hull()
            for (c = centres(n)) translate(c) circle(d = PIPE_OD + 1);
        for (c = centres(n)) translate([PLATE_T, c[0], c[1]]) spigot();
    }
}

// clevis end (n pipes). neck = true for the end that sits on the leg clamp
module joint_clevis(n, neck = false) {
    difference() {
        union() {
            translate([0, 0, Z_C]) forked_hirth_clevis_flat();
            translate([10, -12, 0]) cube([PLATE_X - 10 + 0.1, 24, 34.8]);   // neck, same as old back wall
            plate_and_spigots(n);
        }
        translate([0, 0, Z_C - CLEVIS_GAP/2]) cylinder(r = LUG_D/2 + 0.8, h = CLEVIS_GAP);
        if (neck) {
            translate([0, 0, Z_C + CLEVIS_GAP/2 - 0.9]) cylinder(d = NECK_D + 1.6, h = EAR_TOP + 10);
            translate([0, 0, -0.01]) cylinder(d = M6_HEX_AF / cos(30), h = 6.2, $fn = 6);
        }
    }
}
// lug end, joint axis vertical (lower arm far end -> upper arm clevis)
module joint_lug_z(n) {
    mirror([1, 0, 0]) difference() {
        union() {
            translate([0, 0, Z_C]) mirror([1,0,0]) single_hirth_lug();
            translate([0, -12, 0]) cube([PLATE_X + 0.1, 24, 24]);
            plate_and_spigots(n);
        }
        translate([0, 0, -1]) cylinder(r = LUG_D/2 + 0.8, h = Z_C - LUG_THICK/2 + 1.1);
        translate([0, 0, Z_C + LUG_THICK/2 + 0.1]) cylinder(r = LUG_D/2 + 0.8, h = 80);
    }
}
// lug end, joint axis horizontal (upper arm far end -> wrist adapter)
module joint_lug_y(n) {
    mirror([1, 0, 0]) difference() {
        union() {
            translate([0, 0, Z_C]) rotate([90, 0, 0]) single_hirth_lug();
            translate([0, -LUG_THICK/2, 0]) cube([PLATE_X + 0.1, LUG_THICK, Z_C]);
            plate_and_spigots(n);
        }
        for (sy = [-1, 1]) translate([0, sy * 7.6, Z_C]) rotate([sy > 0 ? -90 : 90, 0, 0]) cylinder(r = LUG_D/2 + 0.8, h = 9.5);
    }
}
// 4g fit test: plate + one spigot, stood on end
module fit_test() { rotate([0, -90, 0]) { rotate([90,0,90]) linear_extrude(3) circle(d = PIPE_OD + 1); translate([3,0,0]) spigot(); } }

P = "lower_clamp_end_3";
if (P == "lower_clamp_end_3") joint_clevis(3, true);
if (P == "lower_far_end_3")   joint_lug_z(3);
if (P == "upper_near_end_2")  joint_clevis(2);
if (P == "upper_far_end_2")   joint_lug_y(2);
if (P == "fit_test")          fit_test();
