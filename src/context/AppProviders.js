import { HistoryProvider } from './HistoryContext';
import { ProfileProvider } from './ProfileContext';
import { SchemesProvider } from './SchemesContext';
import { SettingsProvider } from './SettingsContext';

export function AppProviders({ children }) {
  return (
    <SettingsProvider>
      <ProfileProvider>
        <SchemesProvider>
          <HistoryProvider>{children}</HistoryProvider>
        </SchemesProvider>
      </ProfileProvider>
    </SettingsProvider>
  );
}
