import { HistoryProvider } from './HistoryContext';
import { ProfileProvider } from './ProfileContext';
import { RemindersProvider } from './RemindersContext';
import { SchemesProvider } from './SchemesContext';
import { SettingsProvider } from './SettingsContext';

export function AppProviders({ children }) {
  return (
    <SettingsProvider>
      <ProfileProvider>
        <SchemesProvider>
          <RemindersProvider>
            <HistoryProvider>{children}</HistoryProvider>
          </RemindersProvider>
        </SchemesProvider>
      </ProfileProvider>
    </SettingsProvider>
  );
}
