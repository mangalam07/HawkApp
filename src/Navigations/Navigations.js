import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabs from './BottomTabs';
import Login from '../Screens/Login/Login';
import SplashScreen from '../Screens/Splash/SplashScreen';
import Register from '../Screens/Register/Register';
import ForgotPassword from '../Screens/ForgotPassword/ForgotPassword';
import Details from '../Screens/ViolationDetails/Details';

const Stack = createNativeStackNavigator();

const Navigations = () => {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="SplashScreen" component={SplashScreen} />
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="Register" component={Register} />
      <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
      <Stack.Screen name="MainApp" component={BottomTabs} />
      <Stack.Screen name="Details" component={Details} />
    </Stack.Navigator>
  );
};

export default Navigations;
