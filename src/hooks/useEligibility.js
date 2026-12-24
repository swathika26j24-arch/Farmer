import { useMemo } from 'react';
import { evaluateAllSchemes, evaluateEligibility } from '../services';
import { useProfile } from './useProfile';
import { useSchemes } from './useSchemes';

export function useEligibility(overrideProfile) {
  const { profile } = useProfile();
  const { schemes } = useSchemes();
  const activeProfile = overrideProfile || profile;

  const evaluations = useMemo(
    () => evaluateAllSchemes(schemes, activeProfile),
    [schemes, activeProfile]
  );

  const summary = useMemo(() => {
    const eligible = evaluations.filter((e) => e.result.status === 'eligible').length;
    const partial = evaluations.filter((e) => e.result.status === 'partial').length;
    const notEligible = evaluations.filter((e) => e.result.status === 'not_eligible').length;
    return { eligible, partial, notEligible };
  }, [evaluations]);

  const checkSingle = (scheme) => evaluateEligibility(scheme, activeProfile);

  return { evaluations, summary, checkSingle };
}
