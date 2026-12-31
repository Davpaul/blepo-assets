"""Builds docs/Twist_assembly_manual.pdf: an IKEA-style, one-step-per-page assembly manual.

Every picture is rendered from the same CAD model the STLs come from, so the manual cannot drift from the parts.
Run:  xvfb-run -a python3 manual.py
"""
import math
import os
import sys

import matplotlib
import vtk
from PIL import Image, ImageDraw, ImageFont

import assembly
from render import polydata

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(HERE, '..', 'docs')
OUT = os.path.join(DOCS, 'Twist_assembly_manual.pdf')
FONT_B = os.path.join(matplotlib.get_data_path(), 'fonts/ttf/DejaVuSans-Bold.ttf')
FONT_R = os.path.join(matplotlib.get_data_path(), 'fonts/ttf/DejaVuSans.ttf')
PW, PH = 1240, 1754                       # A4 portrait at 150 dpi
INK, GREY, ORANGE = (20, 20, 20), (205, 205, 205), (242, 140, 40)


def font(sz, bold=True):
    return ImageFont.truetype(FONT_B if bold else FONT_R, sz)


# ---------------------------------------------------------------- the step list
SERVO = {'servo_yaw': 'MG996R', 'servo_lean_roll': '25 kg', 'servo_lean_pitch': '30 kg', 'servo_head_twist': 'MG996R',
         'servo_nod': 'MG996R', 'servo_tilt': 'MG996R', 'servo_jaw': 'MG996R'}
F = lambda kind, size, qty, note='': (kind, size, qty, note)
EARS = F('wood', 'ST4.2 x 16', 4, 'servo ears')
PINCH = lambda n=1: [F('bolt', 'M5 x 25', n), F('nyloc', 'M5', n)]

# Servo leads: (label, PCA9685 channel, extension to add to a 30 cm servo lead, where it runs).
# Lengths come from the CAD route plus slack for the joints it crosses (see docs/WIRING.md).
LEADS = {
    'servo_yaw': ('body twist', 0, None, 'straight to the servo board along the plate'),
    'servo_lean_pitch': ('forward lean', 1, '100 cm', 'down the pole, loop at the pivot, across the plate'),
    'servo_lean_roll': ('side lean', 2, '100 cm', 'down the pole, loop at the pivot, across the plate'),
    'servo_head_twist': ('head twist', 3, '100 + 50 cm', 'along the entry pipe with the sheaths, down the pole'),
    'servo_nod': ('head nod', 4, '50 cm', 'down the pole, loop at the pivot, across the plate'),
    'servo_tilt': ('head tilt', 5, '50 cm', 'down the pole, loop at the pivot, across the plate'),
    'servo_jaw': ('jaw', 6, '50 cm', 'down the pole, loop at the pivot, across the plate'),
    'servo_pan_l': ('left arm pan', 8, '50 cm', 'down the left post to the servo board'),
    'servo_tilt_l': ('left arm tilt', 9, '50 cm', 'down the left post to the servo board'),
    'servo_ext_l': ('left arm piston', 10, '50 cm', 'down the left post to the servo board'),
    'servo_pan_r': ('right arm pan', 12, '50 cm', 'down the right post, across the plate'),
    'servo_tilt_r': ('right arm tilt', 13, '50 cm', 'down the right post, across the plate'),
    'servo_ext_r': ('right arm piston', 14, '50 cm', 'down the right post, across the plate'),
}
W = lambda *names: {'wire': list(names)}

# Printed part codes (cut into each part). The lean parts are the stronger n versions from print/strong.
CODE_RULES = [('tripod_foot', 'B1'), ('twist_servo_mount', 'B2'), ('twist_pulley_servo', 'B3'), ('twist_pulley_turn', 'B4'),
              ('post_foot', 'B5'), ('pole_cap', 'L1'), ('lean_bracket_L', 'L2n'), ('arm_bracket_L', 'L2'),
              ('lean_roll_yoke', 'L3n'), ('lean_pitch_yoke', 'L4n'), ('carriage', 'L5'), ('pole_pull_mount', 'L6n'),
              ('pull_unit', 'L7'), ('drum', 'L8n'), ('counterweight', 'L9n+L10n'), ('knuckle', 'H1'), ('neck_leg', 'H2'),
              ('neck_fork', 'H3n'), ('neck_cross', 'H4'), ('neck_top', 'H5n'), ('head_frame2', 'H6n'), ('jaw_lever', 'H7n'),
              ('paddle', 'H8'), ('post_top', 'A1'), ('arm_base', 'A2'), ('arm_tilt_yoke', 'A3'), ('arm_slide_stage', 'A4'),
              ('arm_rack_guide', 'A5'), ('arm_rack', 'A6'), ('arm_pinion', 'A7'), ('arm_rod_cap', 'A8'), ('speaker_mount', 'S1')]


def code_of(n):
    for pre, c in CODE_RULES:
        if n == pre or n.startswith(pre + '_'):
            return c
    return None
# Plain names for every part, as the parts list on each step shows them. Printed parts also carry their code.
PLAIN = {'tripod_foot': 'tripod foot', 'deck_fixed': 'fixed plate (12 mm board)', 'twist_servo_mount': 'twist servo mount',
         'twist_pulley_servo': 'small pulley, 40 teeth', 'twist_pulley_turn': 'big pulley, 72 teeth', 'lazy_susan': 'lazy susan',
         'turn_beam': 'turning beam (board)', 'pivot_bolt': 'pivot bolt M8 x 100', 'twist_belt': 'GT2 belt, 6 mm, about 40 cm',
         'pole_support': 'your bearing (not drawn)', 'post_foot': 'post foot', 'pipe_pole': 'pole, 25 mm conduit, 25 cm',
         'pole_pull_mount': 'pull-unit mount', 'pole_cap': 'pole cap', 'lean_bracket_L': 'lean bracket (strong)',
         'lean_roll_yoke': 'roll yoke (strong)', 'lean_pitch_yoke': 'pitch yoke (strong)', 'carriage': 'carriage',
         'pipe_entry': 'entry pipe, 25 mm conduit, 48 cm', 'counterweight': 'counterweight cup + lid', 'knuckle': 'knuckle',
         'neck_leg': 'neck leg', 'neck_fork': 'neck fork', 'neck_cross': 'neck cross', 'neck_top': 'neck top',
         'head_frame2': 'head frame', 'jaw_lever': 'jaw lever', 'paddle': 'paddle', 'pull_unit': 'pull unit', 'drum': 'drum',
         'pipe_post': 'arm post, 25 mm conduit, 23 cm', 'post_top': 'post top', 'arm_base': 'arm base',
         'arm_bracket_L': 'tilt bracket', 'arm_tilt_yoke': 'tilt yoke', 'arm_slide_stage': 'piston stage',
         'arm_rack_guide': 'rack guide', 'arm_rack': 'rack', 'arm_pinion': 'pinion', 'arm_rod_cap': 'rod clamp cap',
         'arm_rod': 'puppet arm rod (yours)', 'speaker_mount': 'speaker mount'}
SERVO_JOB = {'servo_yaw': 'body twist', 'servo_lean_roll': 'side lean', 'servo_lean_pitch': 'forward lean',
             'servo_head_twist': 'head twist', 'servo_nod': 'head nod', 'servo_tilt': 'head tilt', 'servo_jaw': 'jaw',
             'servo_pan': 'arm pan', 'servo_tilt_l': 'left arm tilt', 'servo_tilt_r': 'right arm tilt', 'servo_ext': 'arm piston'}


def plain(n):
    """(code or '', plain name) for a scene part."""
    side = ''
    base = n
    for suf, word in (('_l', 'left '), ('_r', 'right ')):
        if n.endswith(suf) and n not in ('servo_tilt',):
            base, side = n[:-2], word
    if n.startswith('servo_'):
        job = SERVO_JOB.get(n) or SERVO_JOB.get(base, base[6:].replace('_', ' '))
        if side and not job.startswith(side.strip()):
            job = side + job
        return '', 'servo: %s (%s)' % (job, SERVO.get(n, 'MG996R'))
    for pre in ('pull_unit', 'drum', 'post_foot', 'knuckle', 'paddle'):
        if base.startswith(pre):
            extra = base[len(pre):].strip('_').replace('_', ' ')
            word = {'nod': 'nod', 'tilt': 'tilt', 'jaw': 'jaw', 'pole': 'pole', 'upper': 'upper', 'lower': 'lower',
                    'speaker': 'speaker', '5': 'neck'}.get(extra, extra)
            return code_of(n) or '', '%s%s%s' % (side, PLAIN[pre], (', ' + word) if word else '')
    return code_of(n) or '', side + PLAIN.get(base, base.replace('_', ' '))

ELEC = ['esp32_board', 'esp32_terminals', 'esp32_devkit', 'esp32_module', 'pca_board', 'pca_headers', 'pca_pins', 'pca_terminal',
        'pca_cap', 'wago_pos', 'wago_pos_levers', 'wago_neg', 'wago_neg_levers', 'power_fuse', 'power_fuse_blade', 'power_switch', 'power_switch_rocker']

STEPS = [
    # (stage, title, new items, fasteners, note, options)
    ('1  BASE', 'Tripod foot under the fixed plate', ['tripod_foot', 'deck_fixed'],
     [F('nut', '1/4"-20', 1, 'from below'), F('nut', 'M8', 1, 'from above'), F('wood', '3.5 x 16', 4)],
     'Press both nuts in first. Drill the plate from the template (docs/boards). The foot centres on the 8.5 mm pivot hole.',
     {'view': 'below', 'frame': ['tripod_foot']}),
    ('1  BASE', 'Electronics box and PC power supply', [],
     [F('wood', '3.5 x 16', 10, 'PSU clamps')],
     'Print and fill the box first: follow its own Build it steps in 3D Builds. Set the PSU fan up, front left of the plate, '
     'tape its spare plugs and coil them in the lead box. Clamps over the PSU, then screw the box down beside it.',
     {'picture': 'psu_mount.png', 'before': ['overview', 'board'], 'after': ['signal'],
      'parts': [('', 'electronics box tray (print/ebox)', 1), ('', 'electronics box lid', 1), ('', 'standby plug collar', 1),
                ('', 'PSU U clamp', 2), ('', 'spare-lead box', 1), ('', 'spare-lead box lid', 1),
                ('', 'old PC power supply (ATX)', 1)]}),
    ('1  BASE', 'Power in and first switch-on', [], [],
     'Follow pages W4 and W5. Meter check before any servo goes on. Then flash the firmware and open the panel on your phone.',
     {'picture': 'ebox_wiring_top.png', 'after': ['psu', 'power', 'big', 'plug']}),
    ('1  BASE', 'Twist servo on the fixed plate', ['twist_servo_mount', 'servo_yaw'],
     [EARS, F('wood', '3.5 x 12', 4, 'mid-slot')],
     'Shaft up, near the front right. Screws in the middle of the slots so it can slide to tension the belt.', W('servo_yaw')),
    ('1  BASE', 'Small pulley on the twist servo', ['twist_pulley_servo'], [F('bolt', 'M3 x 12', 4)],
     'Servo centred first. Disc horn on, then the 40-tooth pulley on the horn.', {}),
    ('1  BASE', 'Lazy susan', ['lazy_susan'], [F('wood', '3.5 x 12', 4)],
     'Centre it on the pivot hole. Drill for its own holes.', {}),
    ('1  BASE', 'Turning beam and big pulley', ['turn_beam', 'twist_pulley_turn', 'pivot_bolt'],
     [F('bolt', 'M8 x 100', 1), F('washer', 'M8 large', 2), F('wood', '3.5 x 12', 8, 'pulley + bearing')],
     'Bolt down through pulley, beam, bearing and plate into the M8 nut in the foot. Snug: the beam must still turn.', {}),
    ('1  BASE', 'Belt', ['twist_belt'], [F('bolt', 'M3 x 20', 1, 'belt clamp')],
     'About 40 cm of 6 mm GT2. Wrap it round both pulleys, tuck both ends in the slots at the back of the big pulley, '
     'clamp. Slide the servo out until the belt twangs, then tighten its screws.', {}),
    ('1  BASE', 'Your bearing under the pole end', ['pole_support'], [],
     'Not drawn yet. Something that carries the end of the beam on the plate: the gap is 8.5 mm.',
     {'frame': ['pole_support', 'turn_beam']}),
    ('2  POLE', 'Pole foot, pole and pull-unit mount', ['post_foot_pole', 'pipe_pole', 'pole_pull_mount'],
     [F('wood', '3.5 x 16', 4)] + PINCH(3),
     '25 mm PVC conduit, 25 cm. Slide the mount down onto the foot before you tighten it. L6n has notches so the pinch bolts slide in; '
     'on an old L6, file a 3 x 10 mm notch on the pad corner at each bolt first (docs/L6_pinch_fix.png).', {}),
    ('2  POLE', 'Pole cap', ['pole_cap'], PINCH(1), 'The flat top must face forward and sit level.', {}),
    ('3  LEAN', 'Bracket and side-lean servo', ['lean_bracket_L', 'servo_lean_roll'],
     [F('wood', '3.5 x 16', 4), EARS, F('nyloc', 'M5', 1)],
     'Screw the bracket to the pole cap. M5 nyloc into the hex pocket inside the back of the cage first. '
     'Use L2n, the strong bracket. The two plain L2s are for the arms. Run the servo lead along the channel in the cage floor '
     'and out of an end. (First-print L2n has no channel: file a 4 mm slot where the lead comes out, edges rounded.)', W('servo_lean_roll')),
    ('3  LEAN', 'Roll yoke', ['lean_roll_yoke'],
     [F('bolt', 'M5 x 16', 1), F('nyloc', 'M5', 1), F('washer', 'M5', 3), F('bolt', 'M3 x 12', 4, 'horn')],
     'L3n, the strong one. Servo centred. It springs on tight: that\'s right. Three printed washers under the bolt head, none between yoke and cage. '
     'Look in: the bolt end should be level with the nyloc, clear of the servo. Horn screws must not touch the servo case.',
     {'picture': 'pivot_washers_assembled.png'}),
    ('3  LEAN', 'Forward-lean servo (30 kg)', ['servo_lean_pitch'], [EARS],
     'Shaft toward the front. Lead along the floor channel and out of the end away from the shaft: the other end is closed by the yoke.', W('servo_lean_pitch')),
    ('3  LEAN', 'Pitch yoke', ['lean_pitch_yoke'],
     [F('nut', 'M4', 4), F('bolt', 'M5 x 16', 1), F('washer', 'M5', 3), F('bolt', 'M3 x 12', 4, 'horn')],
     'L4n, the strong one. Press four M4 nuts into the pockets under the top plate first. Same pivot as step 13: '
     'three printed washers under the bolt head, none between yoke and cage.', {'picture': 'pivot_washers_assembled.png'}),
    ('3  LEAN', 'Carriage', ['carriage'], [F('bolt', 'M4 x 16', 4)], 'The angled clamp points forward and up.', {}),
    ('4  ENTRY PIPE', 'Entry pipe and counterweight', ['pipe_entry', 'counterweight'], PINCH(2),
     '48 cm of conduit. It rises 30 degrees into the hole in his back. Counterweight: cup L9n and lid L10n from print/strong, '
     'filled with nuts or washers, locking screw through the collar into the pipe. Slide it until the rig balances.', {}),
    ('4  ENTRY PIPE', 'Knuckle and neck leg', ['knuckle_5', 'neck_leg'],
     PINCH(1) + [F('bolt', 'M6 x 35', 1), F('nut', 'M6', 1)],
     'Nut goes in the hex pocket on the outside of the leg.', {}),
    ('5  HEAD', 'Neck fork', ['neck_fork'], [F('nut', 'M4', 2), F('bolt', 'M4 x 16', 2)],
     'Press the M4 nuts into the leg first. Fork sockets face down.', {}),
    ('5  HEAD', 'Neck cross', ['neck_cross'], [F('bolt', 'M3 x 40', 1), F('nyloc', 'M3', 1)],
     'This is the nod pin. Snug, then back off a quarter turn. No more than 2 threads past the nyloc: '
     'a longer tail hits H5n when the head tilts, so cut it down.', {}),
    ('5  HEAD', 'Head frame and head twist servo', ['head_frame2', 'servo_head_twist'], [EARS],
     'Servo into H6n only, shaft pointing down. Nothing joins the neck yet: H5n goes between the servo horn and the cube in the next step.',
     dict(W('servo_head_twist'), picture='neck_head_stack.png')),
    ('5  HEAD', 'Neck top', ['neck_top'], [F('bolt', 'M3 x 6', 4), F('bolt', 'M3 x 35', 1), F('nyloc', 'M3', 1)],
     'H5n. ORDER MATTERS: head upside down, screw H5n to the servo horn FIRST (the cube would cover the holes). '
     'Then lower the head so H5n\'s tabs straddle the cube and push the tilt pin through front to back.',
     {'picture': 'neck_top_screws.png'}),
    ('5  HEAD', 'Jaw and paddles', ['jaw_lever', 'paddle_upper', 'paddle_lower'],
     [F('bolt', 'M3 x 45', 1), F('nyloc', 'M3', 1), F('bolt', 'M4 x 16', 4), F('nut', 'M4', 4)],
     'Hinge pin leaves the jaw free to swing. Paddle bolts are vertical: heads inside the mouth, nuts outside.',
     {'picture': 'jaw_side.png'}),
    ('6  LINES', 'Pull units on the pole',
     ['pull_unit_nod', 'pull_unit_tilt', 'pull_unit_jaw', 'servo_nod', 'servo_tilt', 'servo_jaw',
      'drum_nod', 'drum_tilt', 'drum_jaw'],
     [F('wood', '3.5 x 12', 12), F('wood', 'ST4.2 x 16', 12, 'servo ears'), F('bolt', 'M3 x 12', 12)],
     'Nod on the left, tilt on the right, jaw at the back. Sheath sockets point up. Servos at centre before the drums go on.',
     dict({'view': 'back'}, **W('servo_nod', 'servo_tilt', 'servo_jaw'))),
    ('6  LINES', 'Run the five lines', [], [F('bolt', 'M3 x 8', 3, 'line clamps'), F('washer', 'M3', 3)],
     'PTFE sheath from each pull-unit socket up the pole, along the entry pipe, to its socket at the neck. '
     'Nod: 2 lines, tilt: 2 lines, jaw: 1 line and a rubber band. Leave loose loops where the lean bends.',
     {'view': 'back', 'mark': ['pull_unit_nod', 'pull_unit_tilt', 'pull_unit_jaw', 'neck_top', 'neck_fork',
                               'jaw_lever', 'head_frame2'], 'lines': True}),
    ('7  ARMS', 'Right arm: post', ['post_foot_r', 'pipe_post_r', 'post_top_r'],
     [F('wood', '3.5 x 16', 4)] + PINCH(2), '23 cm of conduit. The post top\'s boss points to the side shown.', {}),
    ('7  ARMS', 'Right arm: base and pan servo', ['arm_base_r', 'servo_pan_r'],
     [F('bolt', 'M6 x 30', 1), F('nut', 'M6', 1), EARS], 'The M6 goes in from under the post top.', W('servo_pan_r')),
    ('7  ARMS', 'Right arm: tilt servo', ['arm_bracket_L_r', 'servo_tilt_r'], [F('bolt', 'M3 x 6', 4), EARS],
     'Bracket bolts to the pan servo horn.', W('servo_tilt_r')),
    ('7  ARMS', 'Right arm: tilt yoke', ['arm_tilt_yoke_r'],
     [F('nut', 'M4', 4), F('bolt', 'M5 x 16', 1), F('nyloc', 'M5', 1), F('washer', 'M5', 3), F('bolt', 'M3 x 8', 4)], '', {}),
    ('7  ARMS', 'Right arm: piston stage and servo', ['arm_slide_stage_r', 'servo_ext_r'], [F('bolt', 'M4 x 10', 4), EARS], '', W('servo_ext_r')),
    ('7  ARMS', 'Right arm: pinion', ['arm_pinion_r'], [F('bolt', 'M3 x 12', 4)], 'Servo at centre first.', {}),
    ('7  ARMS', 'Right arm: rack and guide', ['arm_rack_guide_r', 'arm_rack_r'],
     [F('nut', 'M4', 2), F('bolt', 'M4 x 16', 2), F('bolt', 'M3 x 16', 1), F('nut', 'M3', 1)],
     'Rack teeth mesh with the pinion at mid travel. M3 bolt in the tail is the end stop.',
     {'frame': ['arm_rack_guide_r', 'arm_pinion_r', 'arm_rack_r']}),
    ('7  ARMS', 'Right arm: clamp the puppet arm rod', ['arm_rod_cap_r', 'arm_rod_r'],
     [F('bolt', 'M3 x 16', 2), F('nut', 'M3', 2)], 'Rods from 2 to 8 mm fit the V.', {'frame': ['arm_rod_cap_r']}),
    ('7  ARMS', 'Left arm: build it the same way', [
        'post_foot_l', 'pipe_post_l', 'post_top_l', 'arm_base_l', 'servo_pan_l', 'arm_bracket_L_l', 'servo_tilt_l',
        'arm_tilt_yoke_l', 'arm_slide_stage_l', 'servo_ext_l', 'arm_rack_guide_l', 'arm_pinion_l', 'arm_rack_l',
        'arm_rod_cap_l', 'arm_rod_l'], [], 'Repeat the eight right arm steps, mirrored.',
     {'noexplode': True, 'frame': ['post_foot_l', 'arm_slide_stage_l', 'arm_rack_l'], 'repeat': 'right arm',
      'wire': ['servo_pan_l', 'servo_tilt_l', 'servo_ext_l']}),
    ('8  SPEAKER', 'Speaker on the left arm post', ['knuckle_speaker', 'speaker_mount'],
     PINCH(1) + [F('bolt', 'M6 x 30', 1), F('nut', 'M6', 1)],
     'Screw the speaker to the cradle through the diagonal slots.', {}),
]


# Where every fixing in each step goes, in the same order as the step's fastener list.
# A leading '!' means it must go in before something covers it: printed in red.
WHERE = {
    'Tripod foot under the fixed plate': [
        '!Press into the pocket under the foot: the camera-tripod thread',
        '!Press into the pocket on top of the foot: the pivot bolt screws into it later',
        'Through the foot\'s flange up into the underside of the plate, round the pivot hole'],
    'Electronics box and PC power supply': [
        'Through the countersunk holes in the clamp feet into the plate. The front clamp\'s two share the lead-box tongues'],
    'Twist servo on the fixed plate': [
        'Through the servo\'s ears into the mount\'s pilot holes, grommets off',
        'Through the mount\'s four slots into the plate, in the middle of each slot'],
    'Small pulley on the twist servo': [
        'Through the small pulley into the four holes of the servo\'s disc horn'],
    'Lazy susan': [
        'Through the lazy susan\'s own holes into the plate, centred on the pivot hole'],
    'Turning beam and big pulley': [
        'Down through washer, big pulley, beam, lazy susan and plate into the M8 nut in the foot',
        'One under the bolt head on top of the pulley, one between the beam and the lazy susan',
        '4 through the big pulley\'s base into the beam, 4 hold the bearing\'s top ring to the beam'],
    'Belt': [
        'Across the two belt slots at the back of the big pulley. Clamps both belt ends'],
    'Pole foot, pole and pull-unit mount': [
        'Through the pole foot\'s flange into the pole end of the beam',
        'Pinch bolts: 1 in the pole foot\'s lug, 2 in the pull-unit mount\'s lug, through the notches in its pads',
        'On the far end of each of those three pinch bolts'],
    'Pole cap': [
        'Pinch bolt through the cap\'s lug, round the top of the pole',
        'On the far end of that pinch bolt'],
    'Bracket and side-lean servo': [
        'Through L2n\'s four corner holes down into the pole cap\'s flat top. Before the servo',
        'Through the side-lean servo\'s ears into L2n\'s cage',
        '!Into the hex pocket in the floor of L2n\'s cage, before the servo. Pull it home with an M5 bolt'],
    'Roll yoke': [
        'The pivot: through the yoke\'s plain hub into the nyloc in L2n\'s cage floor',
        '!Into the hex pocket in the floor of the cage on top of the yoke, before the forward-lean servo',
        '!Three printed ones under the M5 x 16 head: they stop the bolt tip hitting the servo. None between yoke and cage',
        'Through the yoke\'s slotted arm into the side-lean servo\'s disc horn'],
    'Forward-lean servo (30 kg)': [
        'Through the 30 kg servo\'s ears into the cage on top of the roll yoke'],
    'Pitch yoke': [
        '!Press into the four pockets under the yoke\'s top plate, before the yoke goes on',
        'The pivot: through the yoke\'s plain hub into the nyloc in the roll yoke\'s top cage',
        '!Three printed ones under the M5 x 16 head: they stop the bolt tip hitting the servo. None between yoke and cage',
        'Through the yoke\'s slotted arm into the 30 kg servo\'s disc horn'],
    'Carriage': [
        'Down through the carriage\'s base into the four M4 nuts in the pitch yoke'],
    'Entry pipe and counterweight': [
        'Pinch bolts through the carriage\'s two lugs, round the entry pipe',
        'On the far end of each'],
    'Knuckle and neck leg': [
        'Pinch bolt through the knuckle\'s lug, round the front end of the entry pipe',
        'On the far end of that pinch bolt',
        'Through the knuckle\'s toothed boss and the neck leg',
        '!In the hex pocket on the outside of the leg'],
    'Neck fork': [
        '!Press into the two pockets under the neck leg\'s tab',
        'Down through the fork into those two nuts'],
    'Neck cross': [
        'The nod pin: side to side through the fork and the cross',
        'On the pin\'s end. Snug, then back off a quarter turn'],
    'Head frame and head twist servo': [
        'Through the head twist servo\'s ears into the head frame\'s cage, shaft down'],
    'Neck top': [
        'Up through the neck top into the head twist servo\'s disc horn, from underneath',
        'The tilt pin: front to back through the neck top\'s tabs and the cross',
        'On the tilt pin\'s end'],
    'Jaw and paddles': [
        'The jaw hinge: through the jaw lever\'s cheeks and the hinge block',
        'On the hinge pin\'s end. Leave it free to swing',
        '2 per paddle, through its long slot: upper into the head frame, lower onto the jaw tongue',
        'One on each, with a dab of thread lock'],
    'Pull units on the pole': [
        '4 per pull unit, through it into the pull-unit mount\'s pad',
        '4 per servo, through its ears into the pull unit',
        '4 per drum, through the drum into its servo\'s disc horn'],
    'Run the five lines': [
        'One per drum, in its small hole: traps the line',
        'Under each of those M3 x 8 heads'],
    'Right arm: post': [
        'Through the post foot\'s flange into the plate',
        'Pinch bolts: 1 in the post foot\'s lug, 1 in the post top\'s lug',
        'On the far end of each'],
    'Right arm: base and pan servo': [
        'Up from under the post top, through its toothed boss into the arm base',
        'On the M6 x 30\'s end, inside the arm base',
        'Through the pan servo\'s ears into the arm base'],
    'Right arm: tilt servo': [
        'From inside the bracket\'s cage, through its cross into the pan servo\'s disc horn. Before the tilt servo',
        'Through the tilt servo\'s ears into the bracket\'s cage'],
    'Right arm: tilt yoke': [
        '!Press into the four pockets in the yoke\'s top, before the yoke goes on',
        'The pivot: through the yoke\'s plain hub into the nyloc in the bracket\'s cage',
        '!Into the hex pocket in the bracket\'s cage floor, before the tilt servo (step 28)',
        '!Three printed ones under the M5 x 16 head: they stop the bolt tip hitting the servo. None between yoke and cage',
        'Through the yoke\'s slotted arm into the tilt servo\'s disc horn'],
    'Right arm: piston stage and servo': [
        '2 through the stage\'s cage floor, 2 through the shelf access holes, into the yoke\'s M4 nuts',
        'Through the piston servo\'s ears into the stage, shaft up'],
    'Right arm: pinion': [
        'Through the pinion into the piston servo\'s disc horn'],
    'Right arm: rack and guide': [
        '!Slide into the two slots at the back of the rack guide',
        'Up through the shelf into those two nuts',
        'End stop: through the hole in the rack\'s tail',
        'On the end-stop bolt'],
    'Right arm: clamp the puppet arm rod': [
        'Through the cap and the V clamp on the rack\'s front, rod between them',
        'On each of those two bolts'],
    'Speaker on the left arm post': [
        'Pinch bolt through the knuckle\'s lug, round the left arm post',
        'On the far end of that pinch bolt',
        'Through the knuckle\'s toothed boss and the speaker mount',
        '!In the hex pocket on the mount'],
}

for _st in STEPS:
    assert len(WHERE.get(_st[1], [])) == len(_st[3]), _st[1]


def _totals():
    """Hardware for the whole build, added up from the steps (the left arm repeats the right arm's)."""
    tot, where = {}, {}
    right = [s for s in STEPS if s[1].startswith('Right arm')]
    for st in STEPS:
        fl = [f for s in right for f in s[3]] if st[5].get('repeat') else st[3]
        for kind, size, qty, _ in fl:
            k = (kind, size)
            tot[k] = tot.get(k, 0) + qty
            stage = st[0].split(None, 1)[1].lower().replace(' and esp32', '').replace('entry ', '')
            where.setdefault(k, []).append(stage)
    order = ['wood', 'bolt', 'nut', 'nyloc', 'washer']
    out = []
    def key(kv):
        (kind, size), _ = kv
        nums = [float(t) for t in size.replace('"', ' ').replace('-', ' ').replace('/', ' ').replace('M', ' ').split()
                if t.replace('.', '').isdigit()]
        return order.index(kind), size.split()[0], nums
    for (kind, size), n in sorted(tot.items(), key=key):
        w = ', '.join(dict.fromkeys(where[(kind, size)]))
        out.append((kind, size, n, w[:28]))
    return out


HARDWARE = _totals()


# ------------------------------------------------------------------- icons
def icon(kind, w=110):
    im = Image.new('RGBA', (w, w), (255, 255, 255, 0))
    d = ImageDraw.Draw(im)
    L, fill = max(3, w // 30), (235, 235, 235)
    cx = w // 2
    if kind in ('bolt', 'wood'):
        d.rounded_rectangle([cx - w * .28, w * .08, cx + w * .28, w * .24], 4, fill=fill, outline=INK, width=L)
        d.rectangle([cx - w * .11, w * .24, cx + w * .11, w * .9], fill=fill, outline=INK, width=L)
        for y in range(int(w * .32), int(w * .88), max(6, w // 11)):
            d.line([cx - w * .11, y, cx + w * .11, y + w // 18], fill=INK, width=max(2, L - 1))
        if kind == 'wood':
            d.polygon([(cx - w * .11, w * .9), (cx + w * .11, w * .9), (cx, w * .99)], fill=fill, outline=INK)
    elif kind in ('nut', 'nyloc', 'standoff'):
        if kind == 'standoff':
            d.rounded_rectangle([cx - w * .2, w * .12, cx + w * .2, w * .88], 6, fill=fill, outline=INK, width=L)
            d.ellipse([cx - w * .07, w * .12 - 5, cx + w * .07, w * .12 + 7], fill=(120, 120, 120), outline=INK)
        else:
            r = w * .36
            pts = [(cx + r * math.cos(math.radians(60 * i)), w * .5 + r * math.sin(math.radians(60 * i))) for i in range(6)]
            d.polygon(pts, fill=fill, outline=INK)
            d.line(pts + [pts[0]], fill=INK, width=L)
            d.ellipse([cx - w * .14, w * .36, cx + w * .14, w * .64], fill=(255, 255, 255), outline=INK, width=L)
            if kind == 'nyloc':
                d.arc([cx - w * .3, w * .12, cx + w * .3, w * .52], 180, 360, fill=INK, width=L)
    elif kind == 'washer':
        d.ellipse([cx - w * .38, w * .12, cx + w * .38, w * .88], fill=fill, outline=INK, width=L)
        d.ellipse([cx - w * .16, w * .34, cx + w * .16, w * .66], fill=(255, 255, 255), outline=INK, width=L)
    elif kind == 'knob':
        for i in range(8):
            a = math.radians(45 * i + 22)
            x, y = cx + w * .3 * math.cos(a), w * .5 + w * .3 * math.sin(a)
            d.ellipse([x - w * .1, y - w * .1, x + w * .1, y + w * .1], fill=fill, outline=INK, width=L - 1)
        d.ellipse([cx - w * .3, w * .2, cx + w * .3, w * .8], fill=fill)
        d.line([cx - w * .16, w * .5, cx + w * .16, w * .5], fill=INK, width=L)
        d.line([cx, w * .34, cx, w * .66], fill=INK, width=L)
    return im


def callout(page, x, y, f, w=170):
    kind, size, qty, note = f
    d = ImageDraw.Draw(page)
    d.rounded_rectangle([x, y, x + w, y + 215], 14, fill=(255, 255, 255), outline=INK, width=3)
    page.paste(icon(kind, 100), (x + (w - 100) // 2, y + 8), icon(kind, 100))
    d.text((x + w // 2, y + 140), '%dx' % qty, font=font(44), fill=INK, anchor='mm')
    sz = size.replace('knob_m6', 'knob')
    d.text((x + w // 2, y + 190), sz, font=font(25 if len(sz) < 9 else 21), fill=INK, anchor='mm')
    if note:
        d.text((x + w // 2, y + 228), note, font=font(17, False), fill=(90, 90, 90), anchor='mm')


# ------------------------------------------------------------------ rendering
class Scene:
    def __init__(self, a):
        self.items = a
        self.names = [i[0] for i in a]
        self.pd = {}
        self.bb = {}
        for n, s, c, l in a:
            self.pd[n] = polydata(s, 0.4)
            b = s.BoundingBox()
            self.bb[n] = (b.xmin, b.xmax, b.ymin, b.ymax, b.zmin, b.zmax)
        self.col = {n: c for n, s, c, l in a}

    def centre(self, names):
        xs = [self.bb[n] for n in names]
        return tuple((min(b[2 * k] for b in xs) + max(b[2 * k + 1] for b in xs)) / 2 for k in range(3))

    def extent(self, names):
        xs = [self.bb[n] for n in names]
        return max(max(b[2 * k + 1] for b in xs) - min(b[2 * k] for b in xs) for k in range(3))


def make_actor(pd, col, edges=True, opacity=1.0, pos=(0, 0, 0)):
    out = []
    m = vtk.vtkPolyDataMapper()
    m.SetInputData(pd)
    m.ScalarVisibilityOff()
    a = vtk.vtkActor()
    a.SetMapper(m)
    p = a.GetProperty()
    p.SetColor(*col); p.SetAmbient(0.35); p.SetDiffuse(0.7); p.SetOpacity(opacity)
    a.SetPosition(*pos)
    out.append(a)
    if edges:
        e = vtk.vtkFeatureEdges()
        e.SetInputData(pd)
        e.BoundaryEdgesOff(); e.NonManifoldEdgesOff(); e.ManifoldEdgesOff(); e.FeatureEdgesOn(); e.SetFeatureAngle(35)
        em = vtk.vtkPolyDataMapper()
        em.SetInputConnection(e.GetOutputPort())
        em.ScalarVisibilityOff()
        ea = vtk.vtkActor()
        ea.SetMapper(em)
        ea.GetProperty().SetColor(0.1, 0.1, 0.1)
        ea.GetProperty().SetLineWidth(1.6)
        ea.SetPosition(*pos)
        out.append(ea)
    return out


VIEWS = {'front': (1.0, 1.1, 0.62), 'back': (0.95, -1.1, 0.62), 'below': (1.0, 1.1, -0.55), 'top': (0.3, -0.7, 1.0), 'wire': (-0.45, -0.75, 0.95)}


def render_step(sc, shown_old, new, explode_vec, frame, view, size=1100, mark=None, lines=False, tubes=()):
    ren = vtk.vtkRenderer()
    ren.SetBackground(1, 1, 1)
    for n in shown_old:
        hot = mark and n in mark
        col = sc.col[n] if hot else (0.80, 0.80, 0.80)
        for a in make_actor(sc.pd[n], col, edges=True):
            if not hot:
                a.GetProperty().SetOpacity(1.0)
            ren.AddActor(a)
    for n in new:
        for a in make_actor(sc.pd[n], sc.col[n], edges=True, pos=explode_vec):
            ren.AddActor(a)
    for tb in tubes:
        pts, col = tb[0], tb[1]
        rad = tb[2] if len(tb) > 2 else 4.5
        vp = vtk.vtkPoints(); cells = vtk.vtkCellArray(); cells.InsertNextCell(len(pts))
        for i, q in enumerate(pts):
            vp.InsertNextPoint(*q); cells.InsertCellPoint(i)
        pl = vtk.vtkPolyData(); pl.SetPoints(vp); pl.SetLines(cells)
        tf = vtk.vtkTubeFilter(); tf.SetInputData(pl); tf.SetRadius(rad); tf.SetNumberOfSides(12); tf.Update()
        for a in make_actor(tf.GetOutput(), col, edges=False):
            ren.AddActor(a)
    lo, hi = [1e9] * 3, [-1e9] * 3
    for n in frame:
        b = sc.bb[n]
        for e in ((0, 0, 0), explode_vec):
            for k in range(3):
                lo[k] = min(lo[k], b[2 * k] + e[k]); hi[k] = max(hi[k], b[2 * k + 1] + e[k])
    c = tuple((lo[k] + hi[k]) / 2 for k in range(3))
    diag = math.sqrt(sum((hi[k] - lo[k]) ** 2 for k in range(3)))
    d = max(diag, 120) / 1.25 / 1.15
    v = VIEWS[view]
    nrm = math.sqrt(sum(t * t for t in v))
    cam = ren.GetActiveCamera()
    cam.SetFocalPoint(*c)
    cam.SetPosition(*(c[k] + v[k] / nrm * 3000 for k in range(3)))
    cam.SetViewUp(0, 0, 1)
    cam.ParallelProjectionOn()
    cam.SetParallelScale(d / 2 * 1.25 * 1.12)
    ren.ResetCameraClippingRange()
    win = vtk.vtkRenderWindow()
    win.SetOffScreenRendering(1)
    win.SetSize(size, size)
    win.SetMultiSamples(8)
    win.AddRenderer(ren)
    win.Render()
    w2i = vtk.vtkWindowToImageFilter()
    w2i.SetInput(win)
    w2i.Update()
    wr = vtk.vtkPNGWriter()
    wr.SetWriteToMemory(1)
    wr.SetInputConnection(w2i.GetOutputPort())
    wr.Write()
    import io
    im = Image.open(io.BytesIO(bytes(memoryview(wr.GetResult())))).convert('RGB')

    def px(p):
        co = vtk.vtkCoordinate()
        co.SetCoordinateSystemToWorld()
        co.SetValue(*p)
        win.GetSize()                      # keeps the window alive so the renderer can still project
        x, y = co.GetComputedDisplayValue(ren)
        return x, size - y
    return im, px


def arrow(d, a, b, col=INK, w=7):
    """Dashed line from a to b with an arrowhead at b."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    n = math.hypot(dx, dy)
    if n < 30:
        return
    ux, uy = dx / n, dy / n
    t = 0
    while t < n - 36:
        d.line([a[0] + ux * t, a[1] + uy * t, a[0] + ux * min(t + 22, n - 36), a[1] + uy * min(t + 22, n - 36)], fill=col, width=w)
        t += 36
    h = 34
    tip = b
    base = (b[0] - ux * h, b[1] - uy * h)
    d.polygon([tip, (base[0] - uy * h * .5, base[1] + ux * h * .5), (base[0] + uy * h * .5, base[1] - ux * h * .5)], fill=col)


def line_tubes(sc):
    """Five lines from the three drums up the pole, past the lean, along the entry pipe to the neck (schematic)."""
    out = []
    pole, cap, car = sc.centre(['pipe_pole']), sc.centre(['pole_cap']), sc.centre(['carriage'])
    fork, top = sc.centre(['neck_fork']), sc.centre(['neck_top'])
    spec = [('drum_nod', (0.95, 0.35, 0.10), (-5, 5)), ('drum_tilt', (0.10, 0.55, 0.95), (-5, 5)), ('drum_jaw', (0.15, 0.7, 0.25), (0,))]
    for dn, col, offs in spec:
        c = sc.centre([dn])
        dx, dy = c[0] - pole[0], c[1] - pole[1]
        n = max(1e-6, (dx * dx + dy * dy) ** 0.5)
        ux, uy = dx / n, dy / n
        for o in offs:
            px, py = pole[0] + ux * 30 - uy * o, pole[1] + uy * 30 + ux * o
            pts = [(c[0], c[1], c[2] + 30), (px, py, c[2] + 60), (px, py, cap[2] - 40),
                   (car[0] + o, car[1] - 40, car[2] + 30), (car[0] + o, car[1] + 10, car[2] + 45),
                   (fork[0] + o, fork[1] - 20, fork[2] - 30), (fork[0] + o * 3, fork[1], fork[2] - 5)]
            out.append((pts, col))
    return out


def pick_axis(sc, new, old):
    cn = sc.centre(new)
    near = [n for n in old if sum((sc.centre([n])[k] - cn[k]) ** 2 for k in range(3)) < 260 ** 2]
    co = sc.centre(near) if near else (0, 0, 0)
    v = [cn[k] - co[k] for k in range(3)]
    k = max(range(3), key=lambda i: abs(v[i]))
    # prefer a vertical or horizontal pull that reads well in the iso view
    out = [0, 0, 0]
    out[k] = 1 if v[k] >= 0 else -1
    return out


# ---------------------------------------------------------------------- pages
def wrap_px(d, text, f, width):
    out, line = [], ''
    for w in text.split(' '):
        if d.textlength((line + ' ' + w).strip(), font=f) > width:
            out.append(line); line = w
        else:
            line = (line + ' ' + w).strip()
    return out + [line]


def picture(name, w, h):
    """A saved render from docs/ (the electronics box comes from 3D Builds, not this CAD model), fitted into w x h."""
    img = Image.open(os.path.join(DOCS, name)).convert('RGB')
    r = min(w / img.width, h / img.height)
    img = img.resize((int(img.width * r), int(img.height * r)), Image.LANCZOS)
    out = Image.new('RGB', (w, h), (255, 255, 255))
    out.paste(img, ((w - img.width) // 2, (h - img.height) // 2))
    return out


def rig_names(sc):
    """Everything but the old on-plate electronics, which the electronics box replaces."""
    return [n for n in sc.names if not n.startswith(('esp32', 'pca_', 'power_', 'wago_'))]


def blank():
    return Image.new('RGB', (PW, PH), (255, 255, 255))


def header(page, big, small):
    d = ImageDraw.Draw(page)
    d.text((60, 40), big, font=font(190), fill=INK)
    d.text((60 + len(big) * 118 + 40, 90), small, font=font(30), fill=(110, 110, 110))


def page_cover(sc):
    p = blank()
    d = ImageDraw.Draw(p)
    d.text((PW // 2, 150), 'TWIST', font=font(170), fill=INK, anchor='mm')
    d.text((PW // 2, 290), 'animatronic core', font=font(64, False), fill=INK, anchor='mm')
    names = rig_names(sc)
    im, _ = render_step(sc, names, [], (0, 0, 0), ['tripod_foot', 'head_frame2', 'arm_rod_l', 'arm_rod_r', 'deck_fixed'], 'front', 1150)
    p.paste(im, (45, 380))
    d.text((PW // 2, 1600), 'Assembly instructions', font=font(46), fill=INK, anchor='mm')
    d.text((PW // 2, 1665), 'about 150 hours of printing, 1 weekend to build. Version 3.', font=font(28, False), fill=(110, 110, 110), anchor='mm')
    return p


def page_text(title, lines, extra=None):
    p = blank()
    d = ImageDraw.Draw(p)
    d.text((60, 60), title, font=font(70), fill=INK)
    y = 200
    for h, body in lines:
        d.text((60, y), h, font=font(36), fill=ORANGE)
        y += 56
        for para in body:
            words, line = para.split(' '), ''
            for w in words:
                if d.textlength(line + ' ' + w, font=font(30, False)) > PW - 180:
                    d.text((90, y), line, font=font(30, False), fill=INK); y += 44; line = w
                else:
                    line = (line + ' ' + w).strip()
            d.text((90, y), line, font=font(30, False), fill=INK); y += 46
        y += 30
    return p


def page_parts():
    p = blank()
    d = ImageDraw.Draw(p)
    d.text((60, 60), 'Printed parts', font=font(70), fill=INK)
    d.text((60, 155), 'All 48 pieces (49 with the accessory mount). Quantities are on the plate list.', font=font(28, False), fill=(90, 90, 90))
    img = Image.open(os.path.join(DOCS, 'img', 'printed_parts.png')).convert('RGB')
    r = min((PW - 100) / img.width, (PH - 300) / img.height)
    img = img.resize((int(img.width * r), int(img.height * r)))
    p.paste(img, (50, 230))
    return p


def page_hardware():
    p = blank()
    d = ImageDraw.Draw(p)
    d.text((60, 60), 'Hardware', font=font(70), fill=INK)
    d.text((60, 155), 'Counts for the whole build, no spares. FASTENERS.md has the buying list.', font=font(28, False), fill=(90, 90, 90))
    cols, cw, ch = 5, 232, 238
    for i, (k, size, n, where) in enumerate(HARDWARE):
        x, y = 55 + (i % cols) * cw, 230 + (i // cols) * ch
        d.rounded_rectangle([x, y, x + cw - 16, y + ch - 25], 14, outline=INK, width=2)
        ic = icon(k, 90)
        p.paste(ic, (x + 10, y + 12), ic)
        d.text((x + 115, y + 50), '%dx' % n, font=font(40), fill=INK, anchor='lm')
        d.text((x + 12, y + 135), size.replace('knob_m6', 'knob'), font=font(23 if len(size) < 12 else 18), fill=INK)
        if where:
            d.text((x + 12, y + 178), where, font=font(17, False), fill=(100, 100, 100))
    return p


WIRING_KIT = [  # (item, qty, what for)
    ('Old PC power supply (ATX), +5 V 15 A or more', '1', 'Salvaged. Sits in two printed clamps on the plate. Never open its metal box'),
    ('Printed electronics box, PSU clamps and lead box', '1 set', 'From 3D Builds (Twist electronics box). Its Build it steps say how to fill it'),
    ('Wago 221-415 lever connectors, 5-way', '4', 'Join, +5 V and two GND, inside the box'),
    ('Bare ATO blade fuse holder + 10 A fuse', '1', 'Between the join Wago and the +5 V Wago'),
    ('Rocker switch, KCD1 style, 2-pin', '1', 'Servo power on and off. It only switches the thin green wire'),
    ('Molex tails, 2 (male end, yellow pin out)', '2', 'Cut from Molex-to-SATA adapters or a Molex extension. The PSU plugs into them'),
    ('Servo extension (male end) + POWER SW 2-way lead', '1 each', 'The keyed standby plug: green and purple. Needs its printed collar'),
    ('USB-C breakout board + short USB C-to-C cable', '1 each', 'Standby 5 V to the ESP32. Loops outside the box'),
    ('PCA9685 16-channel servo board', '1', 'Every servo plugs into this. Yours has pins and capacitor on'),
    ('4 female-to-female jumper wires', '4', 'Servo board to the ESP32: GND, SCL, SDA, VCC'),
    ('Servo extension lead, 50 cm', '10', 'Pull units 3, arms 6, head 1'),
    ('Servo extension lead, 100 cm', '3', 'Lean 2, head 1'),
    ('Electrical tape or heat-shrink, ferrules', '1', 'Every join, and the lean lead stubs. Ferrules on the servo board terminal'),
    ('Zip ties + spiral wrap', '1 pack', 'Every 10 cm along pipes'),
]


def page_wiring():
    p = blank()
    d = ImageDraw.Draw(p)
    d.text((60, 60), 'Wiring kit', font=font(70), fill=INK)
    d.text((60, 155), 'Get it all before step 2. Leads assume 30 cm servo leads: measure yours.',
           font=font(24, False), fill=(90, 90, 90))
    y = 215
    for item, q, why in WIRING_KIT:
        d.rounded_rectangle([55, y, PW - 55, y + 76], 10, outline=(38, 150, 64), width=2)
        d.text((80, y + 12), q, font=font(28), fill=(38, 120, 54))
        d.text((230, y + 10), item, font=font(25), fill=INK)
        d.text((230, y + 45), why, font=font(20, False), fill=(90, 90, 90))
        y += 84
    d.text((60, y + 20), 'Tools: multimeter, small screwdriver, soldering iron only if the servo board pins come loose.',
           font=font(23, False), fill=INK)
    return p


def page_step(sc, idx, total, stage, title, new, fast, note, opt, shown_old, all_old):
    p = blank()
    d = ImageDraw.Draw(p)
    d.text((55, 25), str(idx), font=font(210), fill=INK)
    d.text((55 + 130 * len(str(idx)) + 70, 60), stage, font=font(30), fill=ORANGE)
    d.text((55 + 130 * len(str(idx)) + 70, 105), title, font=font(34 if len(title) > 34 else 40), fill=INK)
    cw = 170 if len(fast) <= 4 else 138
    x = PW - 50 - (cw + 10) * len(fast)
    for f in fast[:5]:
        callout(p, x, 175, f, cw)
        x += cw + 10
    view = opt.get('view', 'front')
    frame = opt.get('frame') or new or opt.get('mark') or ['tripod_foot']
    mark = opt.get('mark')
    explode = (0, 0, 0)
    if new and not opt.get('noexplode'):
        ax = pick_axis(sc, new, all_old)
        dist = max(sc.extent(frame), 90) * 0.55
        explode = tuple(a * dist for a in ax)
    # the text under the picture is drawn first, so the picture can shrink to make room for it
    strip = Image.new('RGB', (PW, 900), (255, 255, 255))
    d = ImageDraw.Draw(strip)
    # where each fixing goes
    y = 0
    wl = WHERE.get(title, [])
    if wl:
        d.text((60, y), 'WHERE EACH ONE GOES', font=font(20), fill=ORANGE)
        y += 30
        for (kind, size, qty, _), t in zip(fast, wl):
            first = t.startswith('!')
            t = t.lstrip('!')
            lab = '%dx %s' % (qty, size)
            d.text((60, y), lab, font=font(20), fill=INK)
            col = (200, 30, 30) if first else INK
            ls = wrap_px(d, ('FIRST: ' if first else '') + t, font(20, first), PW - 330)
            for ln in ls:
                d.text((260, y), ln, font=font(20, first), fill=col); y += 26
            y += 4
        y += 8
    # parts list: every new part by code and plain name, identical ones counted together
    rows = {}
    for n in new:
        c, nm = plain(n)
        rows[(c, nm)] = rows.get((c, nm), 0) + 1
    for c, nm, q in opt.get('parts', []):
        rows[(c, nm)] = q
    if rows:
        items = list(rows.items())
        ncol = 2 if len(items) <= 6 else 3
        cw = (PW - 110) // ncol
        nrow = -(-len(items) // ncol)
        fs = 22 if ncol == 2 else 18
        d.text((60, y), 'IN THIS STEP', font=font(20), fill=ORANGE)
        y += 30
        for k, ((c, nm), q) in enumerate(items):
            x, yy = 60 + (k // nrow) * cw, y + (k % nrow) * (fs + 10)
            if c:
                w = d.textlength(c, font=font(fs))
                d.rounded_rectangle([x, yy - 2, x + w + 14, yy + fs + 4], 6, fill=ORANGE)
                d.text((x + 7, yy), c, font=font(fs), fill=(255, 255, 255))
                x += w + 22
            t = nm + ('  x%d' % q if q > 1 else '')
            while d.textlength(t, font=font(fs, False)) > cw - (x - 60 - (k // nrow) * cw) - 10 and len(t) > 8:
                t = t[:-2]
            d.text((x, yy), t, font=font(fs, False), fill=INK)
        y += nrow * (fs + 10) + 8
    if note:
        words, line, lines = note.split(' '), '', []
        for w in words:
            if d.textlength(line + ' ' + w, font=font(27, False)) > PW - 130:
                lines.append(line); line = w
            else:
                line = (line + ' ' + w).strip()
        lines.append(line)
        fsz = 25 if len(lines) <= 3 else 22
        if fsz != 27:
            words, line, lines = note.split(' '), '', []
            for w in words:
                if d.textlength(line + ' ' + w, font=font(fsz, False)) > PW - 130:
                    lines.append(line); line = w
                else:
                    line = (line + ' ' + w).strip()
            lines.append(line)
        y += 6
        for ln in lines[:4]:
            d.text((60, y), ln, font=font(fsz, False), fill=INK); y += fsz + 9
    strip_h = y + 6
    d = ImageDraw.Draw(p)
    banner = 60 if (opt.get('wire') or opt.get('lines')) else 0
    rsz = int(max(560, min(980, PH - 50 - 425 - banner - strip_h)))
    tubes = line_tubes(sc) if opt.get('lines') else ()
    if opt.get('picture'):
        im = picture(opt['picture'], rsz + 20, rsz)
        px = None
    else:
        im, px = render_step(sc, shown_old, new, explode, frame, view, rsz, mark, tubes=tubes)
    d2 = ImageDraw.Draw(im)
    if explode != (0, 0, 0) and px:
        for n in new[:6]:
            if sc.extent([n]) > 260 and n not in frame:
                continue
            c0 = sc.centre([n])
            a = px(tuple(c0[k] + explode[k] for k in range(3)))
            b = px(tuple(c0[k] + explode[k] * 0.12 for k in range(3)))
            arrow(d2, a, b)
    # code badge on every new printed part
    placed = []
    for n in (new if px else []):
        c = code_of(n)
        if not c or (sc.extent([n]) > 400 and n not in frame):
            continue
        c0 = sc.centre([n])
        x, y = px(tuple(c0[k] + explode[k] for k in range(3)))
        x, y = x + 40, y - 40
        for qx, qy in placed:
            if abs(qx - x) < 120 and abs(qy - y) < 56:
                y = qy + 60
        placed.append((x, y))
        f = font(34)
        w = d2.textlength(c, font=f)
        d2.rounded_rectangle([x - w / 2 - 14, y - 26, x + w / 2 + 14, y + 26], 12, fill=ORANGE, outline=INK, width=3)
        d2.text((x, y), c, font=f, fill=(255, 255, 255), anchor='mm')
    p.paste(im, ((PW - im.width) // 2, 425))
    yb = 425 + rsz + 5
    if opt.get('wire'):
        d.rounded_rectangle([70, yb, 1170, yb + 50], 12, fill=(240, 250, 240), outline=(38, 150, 64), width=4)
        d.text((92, yb + 25), 'Don\'t fit the horn yet: wire it first, next page (%db).' % idx, font=font(25), fill=(38, 120, 54), anchor='lm')
    if opt.get('lines'):
        for k, (lab, col) in enumerate((('nod: 2 lines', (242, 90, 25)), ('tilt: 2 lines', (25, 140, 242)), ('jaw: 1 line + rubber band', (38, 178, 64)))):
            d.rounded_rectangle([70 + k * 330, yb + 10, 100 + k * 330, yb + 40], 6, fill=col)
            d.text((110 + k * 330, yb + 25), lab, font=font(24), fill=INK, anchor='lm')
    p.paste(strip.crop((0, 0, PW, strip_h)), (0, yb + banner))
    d = ImageDraw.Draw(p)
    d.text((PW - 60, PH - 40), '%d / %d' % (idx, total), font=font(24, False), fill=(130, 130, 130), anchor='rm')
    return p


def main():
    a = assembly.build(25.0)
    sc = Scene(a)
    pages = [page_cover(sc),
             page_text('Before you start', [
                 ('Tools', ['2, 2.5, 3, 4 mm hex keys.  7, 8, 10, 13 mm spanners.  Drill with 2.5 and 8.5 mm bits.',
                            'Jigsaw for the beam.  Hacksaw for the conduit.  Soldering iron.  Multimeter.',
                            'Print 14 M5 washers first: print/scad/stl/washer_m5.stl.']),
                 ('Boards', ['12 mm ply. Print docs/boards at 100 %, check the 50 mm bar, drill through the crosses.']),
                 ('Three habits', ['1. Centre every servo before fitting its horn (press Home on the ESP32 panel).',
                                   '2. Take the rubber grommets off the servo ears.',
                                   '3. Pivot bolts are hinges: snug, then back off a quarter turn.']),
                 ('Servos', ['MG996R (11): body twist, head twist, nod, tilt, jaw, all six arm servos.',
                             '30 kg: forward lean.  25 kg: side lean.']),
                 ('Servo horns', ['13 round metal 25-tooth disc horns, one per servo. Hub side onto the servo, M3 screws through the printed slots into its 4 holes.']),
                 ('Wiring', ['You wire as you build. After each servo step, a page shows which channel and what lead.']),
                 ('Colour code', ['Orange and blue pieces: printed.  Black: servos.  White: pipe.  Wood colour: plywood.',
                                  'New parts in colour, built parts grey.'])]),
             page_parts(), page_hardware(), page_wiring()]
    done = []
    total = len(STEPS)
    import manual_wiring as MW
    extra = {'overview': lambda: MW.page_overview(sc), 'board': MW.page_board, 'signal': MW.page_signal,
             'psu': MW.page_psu, 'power': MW.page_power, 'big': MW.page_big, 'plug': MW.page_plug}
    for i, (stage, title, new, fast, note, opt) in enumerate(STEPS, 1):
        shown_old = [n for n in done]
        pages += [extra[k]() for k in opt.get('before', [])]
        pages.append(page_step(sc, i, total, stage, title, new, fast, note, opt, shown_old, done))
        done += new
        pages += [extra[k]() for k in opt.get('after', [])]
        if opt.get('wire'):
            pages.append(MW.page_wire_it(sc, '%db' % i, opt['wire'], list(done)))
        print('step', i, title, flush=True)
    # final page
    p = blank()
    d = ImageDraw.Draw(p)
    d.text((PW // 2, 130), 'Done', font=font(150), fill=INK, anchor='mm')
    im, _ = render_step(sc, rig_names(sc), [], (0, 0, 0), ['tripod_foot', 'head_frame2', 'arm_rod_l', 'arm_rod_r', 'deck_fixed'], 'front', 1150)
    p.paste(im, (45, 230))
    for k, t in enumerate(['Next: calibrate each joint on the ESP32 panel.',
                           'See the Calibrate stage of BUILD.md.',
                           'Fit it to the puppet last: paddles in the mouth, rods in the arm clamps.']):
        d.text((PW // 2, 1480 + k * 55), t, font=font(32, False), fill=INK, anchor='mm')
    pages.append(p)
    pages[0].save(OUT, save_all=True, append_images=pages[1:], resolution=150, quality=85)
    print('wrote', OUT, len(pages), 'pages', round(os.path.getsize(OUT) / 1e6, 1), 'MB')


if __name__ == '__main__':
    main()
