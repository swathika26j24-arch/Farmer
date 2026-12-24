import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { ROUTES } from '../constants';
import { useSettings } from '../hooks';
import { HomeScreen, ProfileScreen, SavedSchemesScreen, SchemesScreen } from '../screens';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  [ROUTES.HOME]: { active: 'home', inactive: 'home-outline' },
  [ROUTES.SCHEMES]: { active: 'leaf', inactive: 'leaf-outline' },
  [ROUTES.SAVED_SCHEMES]: { active: 'bookmark', inactive: 'bookmark-outline' },
  [ROUTES.PROFILE]: { active: 'person', inactive: 'person-outline' },
};

export function MainTabNavigator() {
  const { themeColors } = useSettings();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: themeColors.surface },
        headerTintColor: themeColors.text,
        headerShadowVisible: false,
        tabBarActiveTintColor: themeColors.primary,
        tabBarInactiveTintColor: themeColors.textMuted,
        tabBarStyle: {
          backgroundColor: themeColors.surface,
          borderTopColor: themeColors.border,
        },
        tabBarIcon: ({ focused, color, size }) => {
          const iconSet = TAB_ICONS[route.name];
          const iconName = focused ? iconSet.active : iconSet.inactive;
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name={ROUTES.HOME} component={HomeScreen} options={{ title: 'Kisora' }} />
      <Tab.Screen name={ROUTES.SCHEMES} component={SchemesScreen} options={{ title: 'Schemes' }} />
      <Tab.Screen
        name={ROUTES.SAVED_SCHEMES}
        component={SavedSchemesScreen}
        options={{ title: 'Saved' }}
      />
      <Tab.Screen name={ROUTES.PROFILE} component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}
