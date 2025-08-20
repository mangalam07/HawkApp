import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StatusBar } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { rHeight } from '../../Utils/Pixals';
import ForgotStyles from './ForgotStyle';
import LoginStyles from '../Login/LoginStyles';
import CustomButton from '../../Components/CustomButton';
import CustomTextInput from '../../Components/CustomTextInput';

const ForgotPassword = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');

  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const onEmailChange = (text) => {
    setEmail(text);
    if (!text.trim()) {
      setEmailError('Email is required');
    } else if (!validateEmail(text)) {
      setEmailError('Enter a valid email');
    } else {
      setEmailError('');
    }
  };

  const handleSendLink = () => {
    if (!email.trim()) {
      setEmailError('Email is required');
      return;
    }
    if (!validateEmail(email)) {
      setEmailError('Enter a valid email');
      return;
    }

    // Proceed with API call or next action
    console.log('Reset link sent to:', email);
  };

  return (
    <View style={LoginStyles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <View style={ForgotStyles._con}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={ForgotStyles.title}>Forgot password</Text>
      </View>

      <Text style={ForgotStyles.description}>
        Enter your registered email and we will send you a password reset link.
      </Text>

      <CustomTextInput
        placeholder="Email"
        value={email}
        onChangeText={onEmailChange}
        containerStyle={{ marginTop: rHeight(20) }}
      />
      {emailError ? (
        <Text style={LoginStyles.errorText}>{emailError}</Text>
      ) : null}

      <CustomButton
        title="Send reset link"
        onPress={handleSendLink}
        buttonStyle={LoginStyles._con}
      />
    </View>
  );
};

export default ForgotPassword;
