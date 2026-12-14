/* Coverage map: every question family is tagged with a strand and the Year 6 content domain codes
 * from the DfE Key stage 2 mathematics test framework (2016). The code list was read from that
 * document. The one-line descriptions are paraphrased from the Year 6 programme of study. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  var S = { N: 'Number and place value', C: 'Calculations', F: 'Fractions, decimals and percentages', R: 'Ratio and proportion', A: 'Algebra', M: 'Measurement', G: 'Geometry: properties of shapes', P: 'Geometry: position and direction', S: 'Statistics' };
  SR.strands = S;

  /* code, short description, status ('yes' covered by a family, 'part' partly, 'no' not possible on a phone) */
  SR.coverage = [
    ['6N2', 'Read, write, order and compare numbers up to 10,000,000', 'yes'],
    ['6N3', 'Value of each digit in numbers up to 10,000,000', 'yes'],
    ['6N4', 'Round any whole number to a required degree of accuracy', 'yes'],
    ['6N5', 'Use negative numbers in context, intervals across zero', 'yes'],
    ['6N6', 'Solve number and practical problems using 6N2 to 6N5', 'yes'],
    ['6C3', 'Multi-step addition and subtraction problems', 'yes'],
    ['6C4', 'Estimate to check answers and choose a sensible accuracy', 'yes'],
    ['6C5', 'Common factors, common multiples and primes', 'yes'],
    ['6C6', 'Mental calculation with mixed operations and large numbers', 'yes'],
    ['6C7a', 'Multiply multi-digit numbers by two digits (long multiplication)', 'yes'],
    ['6C7b', 'Divide by two digits (long division), interpret remainders', 'yes'],
    ['6C7c', 'Divide by short division, interpret remainders', 'yes'],
    ['6C8', 'Solve problems with all four operations', 'yes'],
    ['6C9', 'Use the order of operations; knowledge of scaling and squares and cubes', 'yes'],
    ['6F2', 'Compare and order fractions, use equivalent fractions', 'yes'],
    ['6F3', 'Add and subtract fractions with different denominators', 'yes'],
    ['6F4', 'Add and subtract mixed numbers', 'part'],
    ['6F5a', 'Multiply proper fractions', 'yes'],
    ['6F5b', 'Divide proper fractions by whole numbers', 'yes'],
    ['6F6', 'Use common factors to simplify fractions; use common multiples to compare', 'yes'],
    ['6F9a', 'Multiply one-digit numbers with up to two decimal places by whole numbers', 'yes'],
    ['6F9b', 'Divide by 10, 100, 1000 with decimals', 'yes'],
    ['6F9c', 'Written division with decimal answers', 'part'],
    ['6F10', 'Solve problems requiring rounding of decimals', 'yes'],
    ['6F11', 'Fraction, decimal and percentage equivalents; recall of common ones', 'yes'],
    ['6R1', 'Solve problems comparing quantities using percentages and fractions', 'yes'],
    ['6R2', 'Solve problems involving the relative sizes of two quantities (ratio)', 'yes'],
    ['6R3', 'Solve problems involving similar shapes and scale factors', 'yes'],
    ['6R4', 'Solve problems involving unequal sharing and grouping', 'yes'],
    ['6A1', 'Use simple formulae', 'yes'],
    ['6A2', 'Generate and describe linear number sequences', 'yes'],
    ['6A3', 'Express missing number problems algebraically', 'yes'],
    ['6A4', 'Find pairs of numbers that satisfy an equation with two unknowns', 'yes'],
    ['6A5', 'Enumerate all possibilities of combinations of two variables', 'yes'],
    ['6M5', 'Convert between metric units, using decimal notation up to three places', 'yes'],
    ['6M6', 'Convert between miles and kilometres and other common old units', 'yes'],
    ['6M7a', 'Perimeter and area of shapes; same area can mean different perimeter', 'yes'],
    ['6M7b', 'Calculate the area of parallelograms and triangles', 'yes'],
    ['6M7c', 'Recognise when it is possible to use formulae for area and volume', 'yes'],
    ['6M8a', 'Calculate, estimate and compare volume of cubes and cuboids', 'yes'],
    ['6M8b', 'Use standard units for volume, cm3 and m3', 'yes'],
    ['6M9', 'Solve problems with units of measure, including time and money, and scaling', 'yes'],
    ['6G2a', 'Compare and classify geometric shapes', 'part'],
    ['6G2b', 'Describe and name 3-D shapes by faces, edges and vertices', 'yes'],
    ['6G3a', 'Draw 2-D shapes using given dimensions and angles', 'no'],
    ['6G3b', 'Recognise, describe and build simple 3-D shapes, including nets', 'no'],
    ['6G4a', 'Find unknown angles in triangles, quadrilaterals and regular polygons', 'yes'],
    ['6G4b', 'Angles on a straight line, at a point, and vertically opposite angles', 'yes'],
    ['6G5', 'Parts of circles: radius, diameter, circumference', 'yes'],
    ['6P2', 'Describe positions on the full coordinate grid (all four quadrants)', 'yes'],
    ['6P3', 'Draw and translate simple shapes on the coordinate plane; reflect them', 'yes'],
    ['6S1', 'Interpret and construct pie charts and line graphs', 'part'],
    ['6S3', 'Calculate and interpret the mean as an average', 'yes']
  ];
  SR.notPossible = [
    'Drawing and measuring with a ruler or protractor (6G3a, 6G3b): these need paper, so the app lists them for you to set by hand.',
    'Writing a full sentence to explain why: the "Show your working" stage and the "what was the trick" tag are the closest this app can get.',
    'Constructing a pie chart or line graph: reading them is covered, drawing them is not.'
  ];

  /* family id -> [strand letter, codes...] */
  var M = {
    ops_groups_left: ['C', '6C3', '6C8'], ops_minibus: ['C', '6C7c', '6C8'], ops_double_less: ['C', '6C3'], ops_boxes_cost: ['C', '6C8', '6M9'],
    money_change: ['M', '6M9', '6C3'], money_multibuy: ['M', '6M9', '6C8'], money_share_bill: ['M', '6M9', '6C7c'],
    time_duration: ['M', '6M9'], time_arrival: ['M', '6M9'], time_weeks: ['M', '6M9'],
    measure_glasses: ['M', '6M5', '6M9'], measure_flour: ['M', '6M5', '6M9'], measure_ribbon: ['M', '6M5', '6M9'],
    geo_perimeter_missing: ['M', '6M7a'], geo_area_compound: ['M', '6M7a'], geo_angles: ['G', '6G4a', '6G4b'],
    frac_of_amount: ['F', '6F5a', '6R1'], frac_two_step: ['F', '6F5a', '6C8'], frac_left_over: ['F', '6F3'],
    pct_discount: ['F', '6R1', '6F11'], pct_of_group: ['F', '6R1', '6F11'],
    ratio_recipe: ['R', '6R2'], ratio_share: ['R', '6R4'], ratio_for_every: ['R', '6R2'],
    alg_think_number: ['A', '6A3'], alg_taxi: ['A', '6A1'], alg_sequence: ['A', '6A2'],
    stats_mean: ['S', '6S3'], stats_table: ['S', '6S1'], stats_bars: ['S', '6S1'], stats_pictogram: ['S', '6S1'],
    num_rounding_limits: ['N', '6N4'], num_temperature: ['N', '6N5'], num_common_multiple: ['C', '6C5'], logic_outfits: ['A', '6A5'],
    ar_long_mult: ['C', '6C7a'], ar_short_div: ['C', '6C7c'], ar_long_div: ['C', '6C7b'], ar_add_fractions: ['F', '6F3'], ar_decimals: ['F', '6F9a'], ar_order_ops: ['C', '6C9'], ar_percent: ['F', '6F11', '6R1'],
    est_mult_context: ['C', '6C4'], est_add_sub: ['C', '6C4'], est_division: ['C', '6C4'], est_decimals: ['C', '6C4'],
    spot_change: ['C', '6C8'], spot_area: ['M', '6M7a'], spot_duration: ['M', '6M9'], spot_share: ['C', '6C8'], spot_buses: ['C', '6C7c'], spot_mean: ['S', '6S3'],
    cal_prime_pairs: ['C', '6C5', '6A5'], money_coin_combos: ['A', '6A4', '6A5'], money_unit_cost: ['M', '6M9', '6R2'], frac_distance_of: ['F', '6F5a', '6R1'],
    stats_pie_total: ['S', '6S1', '6R1'], stats_mean_decimal: ['S', '6S3'], frac_last_container: ['F', '6F2', '6C7c'], ops_output_per_day: ['C', '6C8', '6C7b'],
    ops_stock_days: ['C', '6C8', '6C7b'], pct_remainder_group: ['F', '6R1', '6F11'], money_charity_share: ['C', '6C8', '6F5a'], alg_number_machine: ['A', '6A3'],
    num_halfway: ['N', '6N5'], alg_times_as_heavy: ['A', '6R4', '6A3'], num_roman: ['N', '6N2'], geo_isosceles_para: ['G', '6G4a'], measure_shaded_area: ['M', '6M7b', '6M7c'],
    dec_missing_divisor: ['F', '6F9b'], num_place_add: ['N', '6N3', '6N2'], phys_coin_mass: ['M', '6F9a', '6M9'], ops_three_people: ['C', '6C8'], money_two_items_unknown: ['M', '6M9', '6C8'],
    money_per_pupil: ['M', '6M9', '6C8'], ops_remaining_distance: ['C', '6C3'], dec_trips_table: ['F', '6F9a', '6C8'], time_week_breaks: ['M', '6M9'], ops_between_readings: ['C', '6C3', '6C8'],
    logic_digit_clue: ['N', '6N2', '6C6'], frac_whole_from_part: ['F', '6F5a', '6R1'], stats_group_masses: ['S', '6C8', '6F9a'],
    num_digit_value: ['N', '6N3'], num_order_large: ['N', '6N2'], num_round_nearest: ['N', '6N4'], num_negative_gap: ['N', '6N5', '6N6'],
    cal_prime_factor: ['C', '6C5'], cal_common_factor: ['C', '6C5', '6F6'], cal_squares_cubes: ['C', '6C9'], cal_big_multiply: ['C', '6C7a'], cal_big_divide: ['C', '6C7b'],
    cal_brackets_story: ['C', '6C9', '6C6'], cal_scale_ten: ['C', '6C6', '6F9b'],
    frac_equivalent: ['F', '6F2', '6F6'], frac_compare_story: ['F', '6F2', '6F3'], frac_multiply: ['F', '6F5a'], frac_divide: ['F', '6F5b'], frac_mixed_story: ['F', '6F4'],
    dec_multiply: ['F', '6F9a'], dec_round: ['F', '6F10'], pct_equivalence: ['F', '6F11'], pct_increase: ['F', '6R1', '6F11'],
    ratio_scale_factor: ['R', '6R3'], alg_formula: ['A', '6A1'], alg_two_unknowns: ['A', '6A4'], alg_balance: ['A', '6A3'], alg_nth_term: ['A', '6A2'], alg_enumerate: ['A', '6A5'],
    measure_convert: ['M', '6M5'], measure_imperial: ['M', '6M6'], measure_volume: ['M', '6M8a', '6M8b'], measure_area_triangle: ['M', '6M7b', '6M7c'],
    geo_circle: ['G', '6G5'], geo_angles_more: ['G', '6G4a', '6G4b'], geo_solid_properties: ['G', '6G2b'], geo_coordinates: ['P', '6P2', '6P3'],
    stats_mean_missing: ['S', '6S3'], stats_pie: ['S', '6S1'], stats_line_graph: ['S', '6S1', '6S3'], time_days_between: ['M', '6M9'], time_24h_timetable: ['M', '6M9'], logic_digit_cards: ['N', '6N2', '6N3'], dec_divide: ['F', '6F9c'], geo_classify: ['G', '6G2a']
  };
  SR.meta = {};
  Object.keys(M).forEach(function (id) { SR.meta[id] = { strand: S[M[id][0]], strandKey: M[id][0], codes: M[id].slice(1) }; });
})();
