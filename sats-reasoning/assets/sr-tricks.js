/* "What was the trick?" One short pattern per question family, shown after each answer
 * so the same few patterns become familiar across different stories. */
(function () {
  'use strict';
  var G = typeof globalThis !== 'undefined' ? globalThis : window;
  var SR = G.SR = G.SR || {};
  var T = function (tag, tip) { return { tag: tag, tip: tip }; };
  SR.tricks = {
    ops_groups_left: T('Hidden extra step', 'Find the total first, then take away.'),
    ops_minibus: T('Round up the remainder', 'Leftover people still need a seat, so the answer goes up, not down.'),
    ops_double_less: T('Build one group from the other', 'Work out the second group before you add them together.'),
    ops_boxes_cost: T('Whole boxes only', 'Round up to whole boxes first, then work out the cost.'),
    money_change: T('Total first, change last', 'Add up everything bought, then take it from the note.'),
    money_multibuy: T('Compare like with like', 'Price the singles as if bought one by one, then compare.'),
    money_share_bill: T('Add before you share', 'Include every cost before dividing.'),
    time_duration: T('Count on in chunks', 'Go to the next o\'clock first, then add whole hours and the rest.'),
    time_arrival: T('Hours, then minutes', 'Carry over when the minutes pass 60.'),
    time_weeks: T('Change the unit first', 'Turn weeks into days before you multiply.'),
    measure_glasses: T('Same units', 'Change litres to millilitres before dividing.'),
    measure_flour: T('Same units', 'Change kilograms to grams before subtracting.'),
    measure_ribbon: T('Same units', 'Change metres to centimetres before subtracting.'),
    geo_perimeter_missing: T('Half the perimeter', 'A length and a width together make half the way round.'),
    geo_area_compound: T('Split it or take a piece away', 'Add rectangles together, or subtract the piece cut out.'),
    geo_angles: T('Know the totals', 'Straight line 180, triangle 180, around a point 360.'),
    frac_of_amount: T('Find one part first', 'Divide by the bottom number, then multiply by the top.'),
    frac_two_step: T('A fraction of what is left', 'The second fraction uses the new amount, not the amount you started with.'),
    frac_left_over: T('The whole is one', 'Take what was eaten away from one whole.'),
    pct_discount: T('Find the amount, then use it', 'Work out the percentage first, then decide whether to take it off.'),
    pct_of_group: T('Check what is asked', 'The percentage may be of the group that does, but the question asks who does not.'),
    ratio_recipe: T('Find one first', 'Work out the amount for one, then scale up.'),
    ratio_share: T('Add the parts', 'Total the ratio parts, find one part, then multiply.'),
    ratio_for_every: T('Count the groups', 'Find how many groups there are, then use every group.'),
    alg_think_number: T('Work backwards', 'Undo the last step first.'),
    alg_taxi: T('Fixed plus rate', 'Multiply the rate by the amount, then add the fixed charge. Backwards: subtract the fixed charge first.'),
    alg_sequence: T('Count the jumps', 'The nth term is n minus one jumps from the first term.'),
    stats_mean: T('Total first', 'Mean times the count gives the total. Total divided by the count gives the mean.'),
    stats_table: T('Read exactly what is asked', 'Underline which rows and what to do with them.'),
    stats_bars: T('Read the scale', 'Check what each gridline stands for before reading a bar.'),
    stats_pictogram: T('Use the key', 'Multiply the symbols by what each one is worth.'),
    num_rounding_limits: T('Halfway rounds up', 'The smallest number is exactly halfway down, the largest is one less than halfway up.'),
    num_temperature: T('Cross zero by adding', 'The distance between a negative and a positive number is the two added.'),
    num_common_multiple: T('First shared multiple', 'List the multiples of each until one appears in both.'),
    logic_outfits: T('Multiply the choices', 'Choices that combine multiply. Choices that replace each other add.'),
    est_mult_context: T('Round first, then calculate', 'Use the rounding the question asks for. The answer only has to be close.'),
    est_add_sub: T('Round first, then calculate', 'Round both numbers, then add or subtract.'),
    est_division: T('Round to friendly numbers', 'Pick numbers that divide neatly so you can do it in your head.'),
    est_decimals: T('Round to whole numbers', 'Round each decimal to the nearest whole number, then multiply.'),
    ar_long_mult: T('Split the multiplier', 'Multiply by the ones, then the tens, then add the two parts.'),
    ar_short_div: T('Divide one digit at a time', 'Carry any remainder to the next digit.'),
    ar_long_div: T('Take off chunks', 'Subtract multiples of the divisor, then count how many you took.'),
    ar_add_fractions: T('Same denominator first', 'Change both to the common denominator, then add the tops.'),
    ar_decimals: T('Line up the point', 'Write the numbers so the decimal points sit in a column.'),
    ar_order_ops: T('Order matters', 'Brackets, then multiply and divide, then add and subtract.'),
    ar_percent: T('Build from 10% and 1%', 'Find 10%, then make the percentage out of pieces.')
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SR;
})();
