import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
  ScrollView,
} from 'react-native';
import CustomTextInput from '../../Components/CustomTextInput';
import CustomButton from '../../Components/CustomButton';
import { rHeight } from '../../Utils/Pixals';
import LoginStyles from './LoginStyles';
import COLORS from '../../Utils/Colors';
import fonts from '../../Utils/Fonts';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import Snackbar from 'react-native-snackbar';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [secureText, setSecureText] = useState(true);
  const [usernameError, setUsernameError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  const handleLogin = () => {
    let valid = true;

    if (!username.trim()) {
      setUsernameError('Name or phone number is required');
      valid = false;
    }

    if (!password.trim()) {
      setPasswordError('Password is required');
      valid = false;
    }

    if (!valid) return;

    setLoading(true);
    const data = new URLSearchParams();
    data.append('username', username);
    data.append('password', password);

    axios
      .post('https://cyberhawk.pushpak.cloud/api/login', data.toString(), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        timeout: 10000,
      })
      .then(response => {
        console.log('Login Success:', response?.data?.access_token);
        AsyncStorage.setItem('@UserAuth', response?.data?.access_token);
        AsyncStorage.setItem('UserName', username.toLowerCase());
        Snackbar.show({
          text: '✅ Login successful',
          duration: Snackbar.LENGTH_SHORT,
          backgroundColor: 'green',
          textColor: 'white',
        });
        setLoading(false);
        navigation.replace('MainApp');
      })
      .catch(error => {
        if (error.response) {
          Snackbar.show({
            text: `❌ ${error.response.data.detail || 'Login failed'}`,
            duration: Snackbar.LENGTH_SHORT,
            backgroundColor: 'black',
            textColor: 'white',
          });
          setLoading(false);
        } else if (error.request) {
          Snackbar.show({ text: 'No response from server', duration: Snackbar.LENGTH_SHORT });
          setLoading(false);
        } else {
          Snackbar.show({ text: 'Request error', duration: Snackbar.LENGTH_SHORT });
          setLoading(false);
        }
      });
  };

  const onUsernameChange = (text) => {
    // Remove all spaces and convert to lowercase
    const cleaned = text.replace(/\s/g, '').toLowerCase();
    setUsername(cleaned);
    setUsernameError(cleaned ? '' : 'Name or phone number is required');
  };


  const onPasswordChange = (text) => {
    setPassword(text);
    setPasswordError(text.trim() ? '' : 'Password is required');
  };

  return (
    <ScrollView style={LoginStyles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <Image
        source={require('../../Assets/Logo.png')}
        style={LoginStyles.image}
      />

      <Text style={LoginStyles.welcome}>Welcome back.</Text>

      <CustomTextInput
        placeholder="Name or Phone"
        value={username}
        onChangeText={onUsernameChange}
        autoCapitalize="none"
        keyboardType="default"
        containerStyle={{ marginTop: rHeight(40) }}
      />

      {usernameError ? (
        <Text style={LoginStyles.errorText}>{usernameError}</Text>
      ) : null}

      <CustomTextInput
        placeholder="Enter your password"
        value={password}
        onChangeText={onPasswordChange}
        secureTextEntry={secureText}
        showIcon={true}
        iconName={secureText ? 'visibility-off' : 'visibility'}
        onIconPress={() => setSecureText(!secureText)}
        containerStyle={{ marginTop: rHeight(20) }}
      />
      {passwordError ? (
        <Text style={LoginStyles.errorText}>{passwordError}</Text>
      ) : null}

      {/* <TouchableOpacity
        onPress={() => navigation.navigate('ForgotPassword')}
      >
        <Text style={LoginStyles.forgotText}>Forgot password?</Text>
      </TouchableOpacity> */}

      <CustomButton
        title="Log in"
        onPress={handleLogin}
        buttonStyle={{ marginTop: rHeight(20) }}
        loading={loading}
      />

      {/* <TouchableOpacity
        onPress={() => navigation.navigate('Register')}
        style={LoginStyles._con1}
      >
        <Text style={LoginStyles.registerText}>
          Don’t have an account?{' '}
          <Text
            style={{ color: COLORS.button_color, fontFamily: fonts.Font_500 }}
          >
            Register now
          </Text>
        </Text>
      </TouchableOpacity> */}
    </ScrollView>
  );
};

export default Login;
