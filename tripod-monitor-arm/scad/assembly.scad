use <tripod_caddy.scad>
use <pipe_joints.scad>
use <hinged_clamp.scad>
PIPE_OD = 34.5; PIPE_ID = 30.5; PITCH = 35.5; ZL = PIPE_OD/2;
L_LOW = 200; L_UP = 180;          // joint-centre to joint-centre; pipe length = L - 56
PIPE_START = 28;                  // plate face distance from joint centre
function c3() = [[-PITCH/2, ZL], [PITCH/2, ZL], [0, ZL + PITCH*0.866]];
function c2() = [[-PITCH/2, ZL], [PITCH/2, ZL]];
module pipes(cs, L) for (c = cs) translate([PIPE_START, c[0], c[1]]) rotate([0,90,0])
    difference() { cylinder(d = PIPE_OD, h = L - 2*PIPE_START, $fn = 48); translate([0,0,-1]) cylinder(d = PIPE_ID, h = L, $fn = 48); }
C = "all";
module show(n) if (C == "all" || C == n) children();
show("clamp_body")  body();
show("clamp_jaw")   translate([0, -21.6, 0]) jaw();
show("clamp_knob")  translate([42, -37.6, 25]) rotate([90, 0, 0]) hand_knob();
show("clamp_paddle") translate([42, 16.8, 25]) rotate([-90, 0, 0]) paddle();
show("clamp_bolts") { translate([42, -51, 25]) rotate([-90, 0, 0]) cylinder(d = 6, h = 75, $fn = 24);
                      translate([-48.5, 5.5, -3]) cylinder(d = 5, h = 56, $fn = 24); }
show("leg_ref")     translate([0, -9.8, -60]) cylinder(d = 28, h = 160, $fn = 48);
translate([0, 45, 25]) rotate([90, -35, 0]) translate([0, 0, -19.0]) {
    show("lower_a") joint_clevis(3, true);
    show("lower_pipes") pipes(c3(), L_LOW);
    show("lower_b") translate([L_LOW, 0, 0]) joint_lug_z(3);
    translate([L_LOW, 0, 0]) rotate([0, 0, 65]) {
        show("upper_a") joint_clevis(2);
        show("upper_pipes") pipes(c2(), L_UP);
        show("upper_b") translate([L_UP, 0, 0]) joint_lug_y(2);
        translate([L_UP, 0, 19.0]) {
            show("wrist") translate([0, 0, -19.0]) wrist_adapter();
            translate([46, 0, 0]) rotate([0, 90, 0]) translate([0, 0, 21]) {
                show("spine") caddy_spine();
                show("bar_b") translate([0, -125, 8.5]) caddy_clamp_bar(false);
                show("bar_t") translate([0,  125, 8.5]) caddy_clamp_bar(true);
                show("screen_ref") translate([0, 0, 21]) cube([430, 265, 12], center = true);
            }
        }
    }
}
