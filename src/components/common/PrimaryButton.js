import { Button } from '../ui/Button';

/**
 * Backwards-compatible wrapper around the unified Button component.
 */
export function PrimaryButton(props) {
  return <Button {...props} />;
}
