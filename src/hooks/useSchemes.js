import { useContext } from 'react';
import { SchemesContext } from '../context';

export function useSchemes() {
  const ctx = useContext(SchemesContext);
  if (!ctx) throw new Error('useSchemes must be used inside SchemesProvider');
  return ctx;
}
