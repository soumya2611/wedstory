/**
 * Helpers for ordering Bride and Groom names & sections consistently
 * based on whether the invitation is from the Bride's or Groom's side.
 */

export const isGroomFirst = (config) => config?.nameOrder === 'groom';

export const getOrderedCouple = (config) => {
  const bride = config?.bride || {};
  const groom = config?.groom || {};
  const groomFirst = isGroomFirst(config);

  return {
    groomFirst,
    first: groomFirst ? groom : bride,
    second: groomFirst ? bride : groom,
    firstRole: groomFirst ? 'groom' : 'bride',
    secondRole: groomFirst ? 'bride' : 'groom',
  };
};

export const formatCoupleNames = (config, fallbackBride = 'Bride', fallbackGroom = 'Groom') => {
  const { first, second, groomFirst } = getOrderedCouple(config);
  const firstFallback = groomFirst ? fallbackGroom : fallbackBride;
  const secondFallback = groomFirst ? fallbackBride : fallbackGroom;
  return `${first?.firstName || firstFallback} & ${second?.firstName || secondFallback}`;
};
