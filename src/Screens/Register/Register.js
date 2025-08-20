import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { rHeight } from '../../Utils/Pixals';
import ForgotStyles from '../ForgotPassword/ForgotStyle';
import LoginStyles from '../Login/LoginStyles';
import RegisterStyles from './RegisterStyle';
import CustomButton from '../../Components/CustomButton';
import CustomTextInput from '../../Components/CustomTextInput';
import COLORS from '../../Utils/Colors';

const Register = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [number, setNumber] = useState('');
  const [secureText, setSecureText] = useState(true);
  const [usernameError, setUsernameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [numberError, setNumberError] = useState('');

  const validateEmail = (value) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(value);
  };

  const handleRegister = () => {
    let valid = true;

    if (!username.trim()) {
      setUsernameError('Full name is required');
      valid = false;
    }

    if (!email.trim()) {
      setEmailError('Email is required');
      valid = false;
    } else if (!validateEmail(email)) {
      setEmailError('Enter a valid email');
      valid = false;
    }

    if (!password.trim()) {
      setPasswordError('Password is required');
      valid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      valid = false;
    }

    if (!number.trim()) {
      setNumberError('Phone number is required');
      valid = false;
    } else if (number.length !== 10) {
      setNumberError('Enter a valid 10-digit number');
      valid = false;
    }

    if (!valid) return;

    // Proceed with registration API
    console.log('Registering user with data:', { username, email, password, number });
  };

  return (
    <View style={LoginStyles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <View style={ForgotStyles._con}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={RegisterStyles.title}>Register</Text>
      </View>

      <CustomTextInput
        placeholder="Full Name"
        value={username}
        onChangeText={(text) => {
          setUsername(text);
          setUsernameError(text.trim() ? '' : 'Full name is required');
        }}
        containerStyle={{ marginTop: rHeight(40) }}
      />
      {usernameError ? <Text style={LoginStyles.errorText}>{usernameError}</Text> : null}

      <CustomTextInput
        placeholder="Email"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (!text.trim()) setEmailError('Email is required');
          else if (!validateEmail(text)) setEmailError('Enter a valid email');
          else setEmailError('');
        }}
        containerStyle={{ marginTop: rHeight(18) }}
      />
      {emailError ? <Text style={LoginStyles.errorText}>{emailError}</Text> : null}

      <CustomTextInput
        placeholder="Enter your password"
        value={password}
        onChangeText={(text) => {
          setPassword(text);
          if (!text.trim()) setPasswordError('Password is required');
          else if (text.length < 6) setPasswordError('Password must be at least 6 characters');
          else setPasswordError('');
        }}
        secureTextEntry={secureText}
        showIcon={true}
        iconName={secureText ? 'visibility-off' : 'visibility'}
        onIconPress={() => setSecureText(!secureText)}
        containerStyle={{ marginTop: rHeight(18) }}
      />
      {passwordError ? <Text style={LoginStyles.errorText}>{passwordError}</Text> : null}

      <View style={RegisterStyles.inputContainer}>
        <TouchableOpacity style={RegisterStyles.countryCode}>
          <Image source={require("../../Assets/Flag.png")} style={RegisterStyles.flag} />
          <Text style={RegisterStyles.codeText}>+91</Text>
        </TouchableOpacity>

        <TextInput
          style={RegisterStyles.input}
          placeholder="Phone number"
          placeholderTextColor={COLORS.placeholder_color}
          keyboardType="phone-pad"
          value={number}
          onChangeText={(text) => {
            setNumber(text);
            if (!text.trim()) setNumberError('Phone number is required');
            else if (text.length !== 10) setNumberError('Enter a valid 10-digit number');
            else setNumberError('');
          }}
          maxLength={10}
        />
      </View>
      {numberError ? <Text style={LoginStyles.errorText}>{numberError}</Text> : null}

      <CustomButton
        title="Register"
        onPress={handleRegister}
        buttonStyle={LoginStyles._con}
      />
    </View>
  );
};

export default Register;
