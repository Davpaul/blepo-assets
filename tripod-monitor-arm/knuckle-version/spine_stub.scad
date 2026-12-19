use <tripod_caddy.scad>
$fn=64;
M5_BORE=5.4;
module spine_stub() {
    difference() {
        union() {
            linear_extrude(height = 8.5) {
                offset(r = 5) offset(r = -5) square([46, 200], center = true);
            }
            linear_extrude(height = 6.5) {
                offset(r = 6) offset(r = -6) square([90, 90], center = true);
            }
            for (sign = [-1, 1]) {
                for (sy = [28 : 2.5 : 88]) {
                    translate([-21, (sy * sign) - 0.6, 8.2]) cube([4.5, 1.2, 1.0]);
                    translate([-8.5, (sy * sign) - 0.6, 8.2]) cube([17.0, 1.2, 1.0]);
                    translate([16.5, (sy * sign) - 0.6, 8.2]) cube([4.5, 1.2, 1.0]);
                }
            }
            translate([0, 0, 1]) mirror([0,0,1]) cylinder(d1 = 50, d2 = 25, h = 8);
            translate([0, 0, -47]) cylinder(d = 25, h = 41, $fn = 96);   // stub z -47..-6
            translate([0, -65, -6]) cube([36, 50, 12], center=true);
        }
        for (sx = [-13, 13], sy = [-58, 58]) {
            hull() {
                translate([sx, sy - 28, -1]) cylinder(d = M5_BORE, h = 12);
                translate([sx, sy + 28, -1]) cylinder(d = M5_BORE, h = 12);
            }
        }
        for (vx = [-37.5, 37.5], vy = [-37.5, 37.5]) {
            translate([vx, vy, -1]) cylinder(d = 4.5, h = 10);
        }
        // Two dips carved into the spine routing block
        translate([-10, -95, -6]) rotate([-90, 0, 0]) cylinder(d = 7.6, h = 60);
        translate([-12.8, -95, -13]) cube([5.6, 60, 8]);
        translate([10, -95, -6]) rotate([-90, 0, 0]) cylinder(d = 5.4, h = 60);
        translate([8.05, -95, -13]) cube([3.9, 60, 8]);
    }
}


P="native";
if(P=="native") spine_stub();
if(P=="print") rotate([180,0,0]) spine_stub();
