/* Question types, built from the real papers rather than from curriculum headings.
 * Every one of the 318 questions in the 2016, 2017, 2018, 2019, 2024, 2025 and 2026 Key stage 2 maths
 * reasoning papers (Papers 2 and 3) was read and put into one of these types (see sr-papers.js).
 * A type is only here because real questions of that type were set. Practice is weighted by how
 * often each type has appeared. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};

  var T = [
    ['money', 'Number', 'Money: costs, change and best buys', 'Change from a note, the price of one item from a total, two prices that fit, multi-step costs.'],
    ['pv', 'Number', 'Place value and number facts', 'Digit values in numbers up to 10 million, more or less by a place value, digit cards, number clues.'],
    ['fmp', 'Number', 'Factors, multiples, primes, squares and cubes', 'Tick or sort numbers, common factors and multiples, a prime and a square with a total.'],
    ['fcmp', 'Fractions', 'Compare and order fractions and decimals', 'Put in order, tick those greater or less than a value, insert < > or =.'],
    ['mult', 'Number', 'Multi-step problems: groups and totals', 'Boxes of packs of items, three people compared, totals from several groups.'],
    ['miss', 'Number', 'Missing numbers and related calculations', 'Missing divisors, multiplication grids, < > =, order of operations, table rows.'],
    ['conv', 'Measures', 'Converting units', 'g and kg, ml and l, cm and m, time units, miles and km, how many portions.'],
    ['addsub', 'Number', 'Adding and subtracting in context', 'Stock in and out, how far to a target, differences from a table.'],
    ['area', 'Measures', 'Perimeter and area', 'Missing sides, shapes with equal perimeter, shaded areas, same area on a grid.'],
    ['ang', 'Geometry', 'Angles', 'Angles on a line, around a point, in triangles and parallelograms, acute and obtuse, turns.'],
    ['time', 'Measures', 'Time and timetables', '24-hour clock, timetables, durations, days in months, minutes and seconds.'],
    ['seq', 'Number', 'Sequences', 'Missing terms with a constant step (also decimals, negatives, mixed numbers), a step rule.'],
    ['round', 'Number', 'Rounding', 'Round to 10, 100, 1,000, 10,000 or a million; what could round to this; decimals.'],
    ['rem', 'Number', 'Division with remainders in context', 'Full boxes and left over, how many trips, how many days the stock lasts.'],
    ['mdig', 'Number', 'Missing digits in written calculations', 'Column addition, subtraction, multiplication and long division with gaps.'],
    ['formula', 'Algebra', 'Formulae and expressions', 'A rule in words or symbols, used forwards and backwards; pick the right expression.'],
    ['fdiag', 'Fractions', 'Fractions of shapes', 'Shade a fraction, tick or match shapes with a fraction shaded, percentage shaded.'],
    ['unk', 'Algebra', 'Two unknowns and all possibilities', 'Symbols worth numbers, x + 2y = 20, every combination that works.'],
    ['trans', 'Geometry', 'Translation', 'Move a shape on a grid, describe a move, where a point ends up.'],
    ['solid', 'Geometry', '3-D shapes and nets', 'Faces, edges and vertices, names, nets of cubes and dice.'],
    ['ratio', 'Ratio', 'Ratio and proportion', 'For every..., scaling, three of one cost the same as two of another.'],
    ['neg', 'Number', 'Negative numbers', 'Temperatures, differences across zero, halfway on a number line.'],
    ['refl', 'Geometry', 'Reflection and symmetry', 'Reflect a shape in a mirror line, complete a symmetric design.'],
    ['coord', 'Geometry', 'Coordinates', 'Plot and read points in four quadrants, missing vertices of shapes.'],
    ['vol', 'Measures', 'Volume', 'Cuboids from cubes, same volume, a cube from its net, a bigger cuboid.'],
    ['shape', 'Geometry', '2-D shape properties', 'Parallel and perpendicular lines, diagonals, acute angles in shapes, drawing.'],
    ['scl', 'Measures', 'Reading and marking scales', 'Jugs, weighing scales, rulers, conversion graphs.'],
    ['pct', 'Fractions', 'Percentages of amounts', '35% of an amount, what percentage chose something.'],
    ['feq', 'Fractions', 'Equivalent fractions and mixed numbers', 'Missing numerators and denominators, improper to mixed, simplest form.'],
    ['fdp', 'Fractions', 'Fractions, decimals and percentages', 'Which values are equal, decimals that add to a fraction.'],
    ['famt', 'Fractions', 'Fractions of amounts and of a whole', 'Spent a fraction, find the whole, fraction left after two parts.'],
    ['scale', 'Ratio', 'Scale, maps and similar shapes', 'Map scales, scale models, ratio of sides.'],
    ['pie', 'Statistics', 'Pie charts', 'Read, finish and reason about pie charts.'],
    ['fact', 'Number', 'Using a known fact', 'Use one calculation to do others, mental methods that work.'],
    ['dec', 'Number', 'Decimals in context', 'Lengths, distances and masses with decimals, x and / by 10 and 100.'],
    ['chart', 'Statistics', 'Bar charts and pictograms', 'Read and complete bar charts and pictograms.'],
    ['ordn', 'Number', 'Ordering whole numbers', 'Order large numbers or prices.'],
    ['mean', 'Statistics', 'Mean', 'Mean of a set of values, including decimals.'],
    ['inv', 'Algebra', 'Working backwards', 'Think of a number, number machines run in reverse.'],
    ['table', 'Statistics', 'Tables', 'True statements from a table, grouped tables.'],
    ['roman', 'Number', 'Roman numerals', 'Roman numerals to numbers.'],
    ['fcalc', 'Fractions', 'Calculating with fractions', 'Compare products, difference of a fraction and a decimal.'],
    ['est', 'Number', 'Estimating', 'Pick the best estimate, the pair nearest a target.'],
    ['line', 'Statistics', 'Line graphs', 'Read change and values from a line graph.'],
    ['circ', 'Geometry', 'Circles', 'Radius and diameter.']
  ];
  SR.types = T.map(function (r) { return { id: r[0], group: r[1], name: r[2], looks: r[3] }; });
  SR.typeById = {};
  SR.types.forEach(function (t) { SR.typeById[t.id] = t; });

  /* family -> type */
  var F = {
    money: 'money_change money_multibuy money_share_bill money_two_items_unknown money_per_pupil money_charity_share money_unit_cost tick_two_prices',
    pv: 'num_digit_value num_place_add logic_digit_cards logic_digit_clue tick_place_value pv_more_less_table',
    fmp: 'cal_prime_pairs cal_common_factor cal_prime_factor cal_squares_cubes num_common_multiple sort_number_props tick_common_factors explain_not_prime fmp_square_prime',
    fcmp: 'frac_compare_story order_decimals order_fractions tick_frac_benchmark compare_symbols explain_frac_decimal',
    mult: 'ops_groups_left ops_double_less ops_three_people cal_big_multiply stats_group_masses ops_output_per_day explain_times_as_many',
    miss: 'cal_scale_ten dec_missing_divisor cal_brackets_story grid_mult ratio_table_fill',
    conv: 'measure_glasses measure_flour measure_ribbon measure_convert measure_imperial conv_time_units explain_units',
    addsub: 'ops_remaining_distance ops_between_readings addsub_stock',
    area: 'geo_perimeter_missing geo_area_compound measure_area_triangle measure_shaded_area area_equal_perimeter draw_same_area',
    ang: 'geo_angles geo_angles_more tick_angle_types explain_angle_claim ang_turns read_protractor draw_angle geo_isosceles_para',
    time: 'time_duration time_arrival time_weeks time_days_between time_24h_timetable time_week_breaks time_timetable tick_clock match_clock time_min_sec',
    seq: 'alg_sequence seq_missing_terms tick_count_in explain_every_n',
    round: 'num_rounding_limits num_round_nearest dec_round round_table explain_rounding',
    rem: 'ops_minibus ops_boxes_cost frac_last_container ops_stock_days cal_big_divide rem_full_and_left',
    mdig: 'mdig_add mdig_sub mdig_mult mdig_div',
    formula: 'alg_taxi alg_formula tick_expression',
    fdiag: 'draw_shade_fraction tick_shaded_fraction match_shaded_fraction',
    unk: 'alg_two_unknowns money_coin_combos alg_enumerate logic_outfits unk_symbols tick_missing_combos',
    trans: 'draw_translate trans_describe',
    solid: 'geo_solid_properties match_solid_counts net_opposite',
    ratio: 'ratio_recipe ratio_for_every alg_times_as_heavy ratio_share explain_ratio_claim',
    neg: 'num_temperature num_negative_gap num_halfway',
    refl: 'draw_reflect',
    coord: 'geo_coordinates draw_complete_shape coord_rect_centre',
    vol: 'measure_volume vol_same',
    shape: 'tick_shape_props geo_classify',
    scl: 'read_scale mark_scale',
    pct: 'pct_discount pct_of_group pct_remainder_group pct_from_table explain_percent',
    feq: 'frac_equivalent frac_mixed_story match_mixed fill_equiv_chain',
    fdp: 'pct_equivalence tick_fdp',
    famt: 'frac_of_amount frac_two_step frac_whole_from_part frac_distance_of frac_left_over',
    scale: 'ratio_scale_factor',
    pie: 'stats_pie stats_pie_total draw_pie',
    fact: 'fact_related tick_equal_calcs explain_known_fact',
    dec: 'dec_multiply dec_divide dec_trips_table phys_coin_mass',
    chart: 'stats_bars stats_pictogram draw_bar',
    ordn: 'num_order_large order_numbers',
    mean: 'stats_mean stats_mean_missing stats_mean_decimal',
    inv: 'alg_think_number alg_number_machine',
    table: 'stats_table tick_table_true',
    roman: 'num_roman match_roman',
    fcalc: 'frac_multiply frac_divide',
    est: 'est_mult_context est_add_sub est_division est_decimals tick_best_estimate',
    line: 'stats_line_graph',
    circ: 'geo_circle'
  };
  SR.familyType = {};
  Object.keys(F).forEach(function (t) { F[t].split(' ').forEach(function (id) { SR.familyType[id] = t; }); });

  /* Families taken out because no real paper in seven years asked for that kind of question,
   * or because the content goes beyond Key stage 2. */
  SR.retired = {
    alg_balance: 'Unknowns on both sides of an equation (4n + 8 = 2n + 32) is Key stage 3. No paper asked it.',
    alg_nth_term: 'Finding the position of a term from a rule is Key stage 3. The papers only ask for missing terms or the rule.',
    pct_increase: 'Percentage increase was not set in any of the 14 papers.'
  };

  /* How often each type appeared, used to weight practice. */
  var wCache = null;
  SR.typeWeight = function (typeId) {
    if (!SR.paperItems) return 1;
    if (!wCache) {
      var c = {}, tot = SR.paperItems.length, k = SR.types.length;
      SR.paperItems.forEach(function (i) { c[i.type] = (c[i.type] || 0) + 1; });
      wCache = {};
      SR.types.forEach(function (t) { wCache[t.id] = Math.max(0.5, Math.min(2.5, (c[t.id] || 0) / (tot / k))); });
    }
    return wCache[typeId] || 1;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = SR;
})();
