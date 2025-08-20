import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Image, Text } from 'react-native';
import Cameras from '../Screens/Camera/Cameras';
import Violations from '../Screens/ViolationsList/Violations';
import Account from '../Screens/Account/Account';

const Tab = createBottomTabNavigator();

const BottomTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: 'black',
        tabBarInactiveTintColor: '#888',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          paddingBottom: 1,
        },
        tabBarIcon: ({ focused, color }) => {
          let icon;

          if (route.name === 'Violations') {
            icon = focused
              ? require('../Assets/Violations_on.png')
              : require('../Assets/Violations_off.png');
          } else if (route.name === 'Camera') {
            icon = focused
              ? require('../Assets/Camera_on.png')
              : require('../Assets/Camera_off.png');
          } else if (route.name === 'Account') {
            icon = focused
              ? require('../Assets/User_on.png')
              : require('../Assets/User_off.png');
          }

          return (
            <Image
              source={icon}
              style={{
                width: 24,
                height: 24,
                tintColor: color,
                margin: 8
              }}
              resizeMode="contain"
            />
          );
        },
      })}
    >
      <Tab.Screen name="Violations" component={Violations} />
      <Tab.Screen name="Camera" component={Cameras} />
      <Tab.Screen name="Account" component={Account} />
    </Tab.Navigator>
  );
};

export default BottomTabs;
