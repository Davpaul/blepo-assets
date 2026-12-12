// ============================================================================
// ARTICULATING TRIPOD LEG ARM & ADJUSTABLE 19" USB-C MONITOR CADDY
// Updated: Solid V-Block Leg Clamp (No Internal Cutout) + Full Clevis Clearance
// ============================================================================

// Select part in the Customizer panel (or edit string below) to render & export STL:
PART_TO_RENDER = "assembly_preview"; // [assembly_preview, leg_clamp_front, leg_clamp_back, lower_arm, upper_arm, wrist_adapter, caddy_spine, caddy_bottom_bar, caddy_top_bar, hand_knob]

$fn = 64;

// --- Parametric Dimensions & Clearances ---
LUG_D         = 38.0;     // Circular Hirth joint diameter (R = 19.0mm)
LUG_THICK     = 14.0;     // Single lug thickness
CLEVIS_GAP    = 15.6;     // Inner clevis gap (0.8mm clearance per side for teeth)
EAR_TOP       = 8.0;      // Top clevis ear thickness
EAR_BOT       = 11.2;     // Bottom clevis ear thickness (aligns pivot z_c = 19.0mm with Z=0 bed)
HIRTH_TEETH   = 24;       // 15-degree angular indexing
HIRTH_DEPTH   = 1.4;      // Radial tooth depth
M6_BORE       = 6.4;      // M6 bolt clearance
M6_HEX_AF     = 10.35;    // M6 nut/bolt-head press-fit across-flats
M5_BORE       = 5.4;      // M5 bolt clearance
M5_HEX_AF     = 8.3;      // M5 nut press-fit across-flats

LOWER_ARM_LEN = 150.0;
UPPER_ARM_LEN = 135.0;
CADDY_BAR_W   = 184.0;    // Narrower than 19" monitor (~430mm) so side corners stay clear
NECK_D        = 20.0;     // leg-clamp neck diameter (rear clevis ear is bored to clear it)
HOOK_THROAT   = 16.5;     // Fits 8-15mm thick monitors + 2mm adhesive foam pads

// --- CORE MODULES ---
module hirth_ring(r_in = 7.8, r_out = 18.8, teeth = HIRTH_TEETH, depth = HIRTH_DEPTH, base_h = 1.2) {
    step_deg = 360.0 / teeth;
    for (i = [0 : teeth - 1]) {
        rotate([0, 0, i * step_deg]) {
            polyhedron(
                points = [
                    [r_in * cos(0),             r_in * sin(0),             -base_h],
                    [r_in * cos(step_deg*0.5),  r_in * sin(step_deg*0.5),  -base_h],
                    [r_in * cos(step_deg),      r_in * sin(step_deg),      -base_h],
                    [r_in * cos(0),             r_in * sin(0),             -0.5 * depth * (r_in/r_out)],
                    [r_in * cos(step_deg*0.5),  r_in * sin(step_deg*0.5),   0.5 * depth * (r_in/r_out)],
                    [r_in * cos(step_deg),      r_in * sin(step_deg),      -0.5 * depth * (r_in/r_out)],
                    [r_out * cos(0),            r_out * sin(0),            -base_h],
                    [r_out * cos(step_deg*0.5), r_out * sin(step_deg*0.5), -base_h],
                    [r_out * cos(step_deg),     r_out * sin(step_deg),     -base_h],
                    [r_out * cos(0),            r_out * sin(0),            -0.5 * depth],
                    [r_out * cos(step_deg*0.5), r_out * sin(step_deg*0.5),  0.5 * depth],
                    [r_out * cos(step_deg),     r_out * sin(step_deg),     -0.5 * depth]
                ],
                faces = [
                    [0, 1, 4, 3], [1, 2, 5, 4],
                    [6, 9, 10, 7], [7, 10, 11, 8],
                    [0, 6, 7, 1], [1, 7, 8, 2],
                    [3, 4, 10, 9], [4, 5, 11, 10],
                    [0, 3, 9, 6], [2, 8, 11, 5]
                ],
                convexity = 4
            );
        }
    }
}

module hex_pocket(af, h) {
    cylinder(d = af / cos(30), h = h, $fn = 6);
}

module single_hirth_lug(thick = LUG_THICK) {
    difference() {
        union() {
            cylinder(d = LUG_D, h = thick, center = true);
            translate([0, 0,  thick/2 + 0.3]) hirth_ring();
            translate([0, 0, -thick/2 - 0.3]) mirror([0, 0, 1]) hirth_ring();
        }
        cylinder(d = M6_BORE, h = thick + 6, center = true);
    }
}

// Flat-bottomed forked clevis: pivot sits at Z = 19.0mm so bottom ear is flush at Z = 0
module forked_hirth_clevis_flat(gap = CLEVIS_GAP, ear_top = EAR_TOP, ear_bot = EAR_BOT, hex_trap = true) {
    z_in  = gap / 2;
    z_top = z_in + ear_top;
    z_bot = z_in + ear_bot; // 7.8 + 11.2 = 19.0mm
    difference() {
        union() {
            translate([0, 0, -z_bot]) cylinder(d = LUG_D, h = ear_bot);
            translate([0, 0, -z_in + 0.1]) hirth_ring();
            translate([0, 0, z_in]) cylinder(d = LUG_D, h = ear_top);
            translate([0, 0, z_in - 0.1]) mirror([0, 0, 1]) hirth_ring();
        }
        cylinder(d = M6_BORE, h = 2 * z_bot + 4, center = true);
        if (hex_trap) {
            translate([0, 0, z_top - 5.2]) hex_pocket(M6_HEX_AF, 6.0);
        }
    }
}

// Symmetric forked clevis (for wrist adapter)
module forked_hirth_clevis(gap = CLEVIS_GAP, ear = EAR_TOP, hex_trap = true) {
    forked_hirth_clevis_flat(gap = gap, ear_top = ear, ear_bot = ear, hex_trap = hex_trap);
}

// Lightened I-beam: flanges + centre web with diamond (45-degree, self-supporting) windows.
// Open pockets either side of the web; solid end blocks; solid cable rail on +Y with the two snap-in dips.
module i_beam(len, w = 24, h = 24, flange = 4.5, web = 7.5, cables = true, win_d = 6.0, win_gap = 6.5, edge = 26) {
    p = 2*win_d + win_gap;                       // window pitch
    n = floor((len - 2*edge + win_gap) / p);     // number of windows that fit between the solid ends
    x0 = len/2 - (n-1)*p/2;
    difference() {
        union() {
            // top / bottom flanges, extended into the cable rail so the rail is firmly fused
            for (zz = [-h/2, h/2 - flange])
                translate([0, -w/2, zz]) cube([len, w + (cables ? 4 : 0), flange]);
            // centre web
            translate([0, -web/2, -h/2]) cube([len, web, h]);
            // solid end blocks (joint roots)
            translate([0, -w/2, -h/2]) cube([6, w, h]);
            translate([len - 6, -w/2, -h/2]) cube([6, w, h]);
            // solid cable rail along the +Y edge
            if (cables) translate([8, w/2 - 0.5, -h/2]) cube([len - 16, 8.0, h]);
        }
        // diamond windows through the web (axis along Y)
        if (n > 0) for (i = [0 : n - 1])
            translate([x0 + i*p, 0, 0]) rotate([90, 0, 0])
                linear_extrude(height = web + 2, center = true)
                    polygon([[-win_d, 0], [0, win_d], [win_d, 0], [0, -win_d]]);
        // The "Two Dips" (recessed snap-fit cable channels)
        if (cables) {
            translate([-1, w/2 + 3.8, 5.2]) rotate([0, 90, 0]) cylinder(d = 7.6, h = len + 2);
            translate([-1, w/2 + 3.8, 5.2 - 2.8]) cube([len + 2, 5.0, 5.6]);
            translate([-1, w/2 + 3.8, -5.2]) rotate([0, 90, 0]) cylinder(d = 5.4, h = len + 2);
            translate([-1, w/2 + 3.8, -5.2 - 1.95]) cube([len + 2, 5.0, 3.9]);
        }
    }
}

// --- PARTS ---
// Open 90-degree V-groove cutter: apex at (0, depth), opening toward -Y
module v_groove_open_neg_y(depth = 10.0, h = 52.0) {
    translate([0, depth, -1])
        mirror([0, 1, 0])
        rotate([0, 0, 45])
        cube([24, 24, h]);
}

module leg_clamp_front() {
    difference() {
        union() {
            // Solid front jaw block: Y = 0..24mm (74mm wide x 50mm tall)
            translate([0, 12, 25]) cube([74, 24, 50], center = true);

            // Tapered conical gusset collar at base of neck (Y = 20..26mm) for bending strength
            translate([0, 20, 25]) rotate([-90, 0, 0]) cylinder(d1 = 44, d2 = NECK_D, h = 6);

            // Cylindrical neck (D = NECK_D); the arm's rear ear is bored to clear it
            translate([0, 20, 25]) rotate([-90, 0, 0]) cylinder(d = NECK_D, h = 25);

            // Hirth lug centered at Y = 45mm (rear clevis ear at Y=26 clears Y=24 block by 2mm)
            translate([0, 45, 25]) rotate([90, 0, 0]) single_hirth_lug(thick = 14);
        }
        // Shallow 10mm-deep V-groove opening cleanly on the Y=0 clamping face
        // Leaves 14mm solid block + 21mm solid neck (35mm total) behind the V-apex
        v_groove_open_neg_y(depth = 10.0, h = 52.0);

        // M6 pivot bolt: bore runs from a head recess in the V-groove apex, through block + neck + lug
        translate([0, 4, 25]) rotate([-90, 0, 0]) cylinder(d = M6_BORE, h = 50);
        translate([0, 4, 25]) rotate([-90, 0, 0]) cylinder(d = 11.5, h = 6.5);

        // Four M5 clamping bolt bores + counterbores
        for (hx = [-27, 27], hz = [10, 40]) {
            translate([hx, 26, hz]) rotate([90, 0, 0]) cylinder(d = M5_BORE, h = 30);
            translate([hx, 24.5, hz]) rotate([90, 0, 0]) cylinder(d = 9.5, h = 7.0);
        }
    }
}

module leg_clamp_back() {
    difference() {
        // Solid rear jaw block: Y = -16..0mm (74mm wide x 16mm deep x 50mm tall)
        translate([0, -8, 25]) cube([74, 16, 50], center = true);

        // 8mm-deep V-groove opening cleanly on the Y=0 clamping face (leaves 8mm solid back wall)
        mirror([0, 1, 0]) v_groove_open_neg_y(depth = 8.0, h = 52.0);

        // Four M5 bolt bores + captive M5 hex nut pockets on the outer rear face (Y = -16)
        for (hx = [-27, 27], hz = [10, 40]) {
            translate([hx, 2, hz]) rotate([90, 0, 0]) cylinder(d = M5_BORE, h = 20);
            translate([hx, -11.0, hz]) rotate([90, 30, 0]) hex_pocket(M5_HEX_AF, 5.5);
        }
    }
}

// Back wall tying the two clevis ears together, kept clear of the mating lug's swept disc (r = LUG_D/2 + 0.8)
module clevis_back_wall() {
    z_lo = LUG_D/2 - CLEVIS_GAP/2;               // 11.2
    z_top = LUG_D/2 + CLEVIS_GAP/2 + EAR_TOP;    // 34.8
    difference() {
        union() {
            translate([10, -12, 0]) cube([22, 24, z_top]);
            // sloped transition down to the 24mm beam (top-facing slope, no overhang)
            hull() {
                translate([31, -12, 0]) cube([1, 24, z_top]);
                translate([50, -12, 0]) cube([1, 24, 24]);
            }
        }
        translate([0, 0, z_lo]) cylinder(r = LUG_D/2 + 0.8, h = CLEVIS_GAP);
    }
}

module lower_arm() {
    z_c = LUG_D / 2;
    z_gap_top = z_c + CLEVIS_GAP/2;
    difference() {
    union() {
        translate([0, 0, z_c]) forked_hirth_clevis_flat();
        difference() {
            union() {
                translate([12, 0, 12]) i_beam(LOWER_ARM_LEN - 24, w = 24, h = 24, cables = true);
                clevis_back_wall();
            }
            // keep the beam out of the mating clevis' lower ear / tooth zone at the far lug
            translate([LOWER_ARM_LEN, 0, -1]) cylinder(r = LUG_D/2 + 0.8, h = z_c - LUG_THICK/2 + 1.1);
            // keep the beam out of the mating lug's swept disc in this arm's own clevis gap
            translate([0, 0, z_c - CLEVIS_GAP/2]) cylinder(r = LUG_D/2 + 0.8, h = CLEVIS_GAP);
        }
        translate([LOWER_ARM_LEN, 0, z_c]) single_hirth_lug();
    }
    // Bore the rear (top) clevis ear and back wall so the leg-clamp neck passes through and the arm can swing
    translate([0, 0, z_gap_top - 0.9]) cylinder(d = NECK_D + 1.6, h = EAR_TOP + 6);
    // M6 nut trap in the front (bed-side) ear: the pivot bolt head sits in the leg clamp
    translate([0, 0, -0.01]) hex_pocket(M6_HEX_AF, 6.2);
    }
}

module upper_arm() {
    z_c = LUG_D / 2;
    union() {
        translate([0, 0, z_c]) forked_hirth_clevis_flat();
        difference() {
            union() {
                translate([12, 0, 12]) i_beam(UPPER_ARM_LEN - 24, w = 24, h = 24, cables = true);
                clevis_back_wall();
            }
            translate([0, 0, z_c - CLEVIS_GAP/2]) cylinder(r = LUG_D/2 + 0.8, h = CLEVIS_GAP);
            // keep the beam out of the wrist adapter's clevis ears (|y| >= 7.6) around the far lug
            for (sy = [-1, 1])
                translate([UPPER_ARM_LEN, sy * 7.6, z_c]) rotate([sy > 0 ? -90 : 90, 0, 0])
                    cylinder(r = LUG_D/2 + 0.8, h = 9.5);
        }
        translate([UPPER_ARM_LEN - 20, -LUG_THICK/2, 0]) cube([20, LUG_THICK, z_c]);
        translate([UPPER_ARM_LEN, 0, z_c]) rotate([90, 0, 0]) single_hirth_lug();
    }
}

module wrist_adapter() {
    z_c = LUG_D / 2;
    translate([0, 0, z_c]) {
        rotate([90, 0, 0]) forked_hirth_clevis();
        difference() {
            translate([11, -15.8, -15.8]) cube([24, 31.6, 31.6]);
            // swept discs of the two mating lugs
            rotate([90, 0, 0]) cylinder(r = LUG_D/2 + 0.8, h = CLEVIS_GAP, center = true);
            translate([46, 0, 0]) cylinder(r = LUG_D/2 + 0.8, h = CLEVIS_GAP, center = true);
        }
        translate([46, 0, 0]) forked_hirth_clevis();
    }
}

module caddy_spine() {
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
            translate([0, 0, -21.0]) rotate([0, 90, 0]) single_hirth_lug();
            translate([-7, -14, -18]) cube([14, 28, 19]);
            translate([-14, -10, -8]) cube([28, 20, 9]);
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

module caddy_clamp_bar(is_top = false) {
    mirror([0, is_top ? 1 : 0, 0]) {
        difference() {
            union() {
                linear_extrude(height = 6.5) {
                    offset(r = 4) offset(r = -4) square([CADDY_BAR_W, 34], center = true);
                }
                linear_extrude(height = 10.5) {
                    offset(r = 3) offset(r = -3) square([44, 30], center = true);
                }
                for (hx = [-78, 78]) {
                    translate([hx - 12, -17, 5.5]) cube([24, 6.5, HOOK_THROAT + 5.5]);
                    translate([hx - 12, -17, 6.5 + HOOK_THROAT]) cube([24, 8.5, 4.5]);
                    translate([hx - 12, -17, 5.5]) cube([24, 32, 3.0]);
                }
            }
            for (sx = [-13, 13]) {
                translate([sx, 0, -1]) cylinder(d = M5_BORE, h = 13);
                translate([sx, 0, 6.2]) hex_pocket(M5_HEX_AF, 5.0);
            }
        }
    }
}

module hand_knob() {
    difference() {
        linear_extrude(height = 16.0) {
            union() {
                circle(d = 35);
                for (a = [0 : 60 : 300])
                    rotate([0, 0, a]) translate([16.5, 0]) circle(d = 9.5);
            }
        }
        translate([0, 0, -1]) cylinder(d = M6_BORE, h = 18);
        translate([0, 0, 9.5]) hex_pocket(M6_HEX_AF, 7.5);
    }
}

// --- PART DISPATCHER ---
if (PART_TO_RENDER == "leg_clamp_front")  leg_clamp_front();
if (PART_TO_RENDER == "leg_clamp_back")   leg_clamp_back();
if (PART_TO_RENDER == "lower_arm")        lower_arm();
if (PART_TO_RENDER == "upper_arm")        upper_arm();
if (PART_TO_RENDER == "wrist_adapter")    wrist_adapter();
if (PART_TO_RENDER == "caddy_spine")      caddy_spine();
if (PART_TO_RENDER == "caddy_bottom_bar") caddy_clamp_bar(false);
if (PART_TO_RENDER == "caddy_top_bar")    caddy_clamp_bar(true);
if (PART_TO_RENDER == "hand_knob")        hand_knob();

if (PART_TO_RENDER == "assembly_preview") {
    color("SlateGray") leg_clamp_front();
    // Positioned for a 28mm tripod leg centered at Y = -9.8mm
    translate([0, -21.6, 0]) color("DimGray") leg_clamp_back();
    %translate([0, -9.8, -25]) cylinder(d = 28, h = 100);

    // Pivot at Y = 45.0mm, Z = 25.0mm (2mm clearance behind clevis ear)
    translate([0, 45, 25]) rotate([90, -35, 0]) translate([0, 0, -19.0]) {
        color("SteelBlue") lower_arm();

        translate([LOWER_ARM_LEN, 0, 0]) rotate([0, 0, 65]) {
            color("RoyalBlue") upper_arm();

            translate([UPPER_ARM_LEN, 0, 19.0]) {
                translate([0, 0, -19.0]) color("DimGray") wrist_adapter();
                translate([46, 0, 0]) rotate([0, 90, 0]) translate([0, 0, 21]) {
                    color("DarkSlateGray") caddy_spine();

                    translate([0, -125, 8.5]) color("Teal") caddy_clamp_bar(false);
                    translate([0,  125, 8.5]) color("Teal") caddy_clamp_bar(true);
                    %translate([0, 0, 21]) cube([430, 265, 12], center = true);
                }
            }
        }
    }
}
