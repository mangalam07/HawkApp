import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
} from 'react-native';
import AccountStyles from './AccountStyles';
import LoginStyles from '../Login/LoginStyles';
import CustomTextInput from '../../Components/CustomTextInput';
import { rHeight, rWidth } from '../../Utils/Pixals';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { useEffect } from 'react';

const Account = () => {
  const navigation = useNavigation();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confrompassword, setConfromPassword] = useState('');
  const [secureText, setSecureText] = useState(true);
  const [secureTextc, setSecureTextc] = useState(true);
  const [username, setUsername] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [newPasswordError, setNewPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');

  const handleUpdate = () => {
    let valid = true;

    if (!password.trim()) {
      setPasswordError('Current password is required');
      valid = false;
    } else {
      setPasswordError('');
    }

    if (!newPassword.trim()) {
      setNewPasswordError('New password is required');
      valid = false;
    } else if (newPassword.length < 6) {
      setNewPasswordError('Password must be at least 6 characters');
      valid = false;
    } else {
      setNewPasswordError('');
    }

    if (!confrompassword.trim()) {
      setConfirmPasswordError('Please confirm your password');
      valid = false;
    } else if (confrompassword !== newPassword) {
      setConfirmPasswordError('Passwords do not match');
      valid = false;
    } else {
      setConfirmPasswordError('');
    }

    if (!valid) return;

    // Proceed with password update logic
    console.log('Updating password...');
  };

  const Logout = async () => {
    try {
      await AsyncStorage.clear();
      // navigation.replace('Login');
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  useEffect(() => {
    const fetchUser = async () => {
      const getUser = await AsyncStorage.getItem('UserName');
      if (getUser) setUsername(getUser);
    };

    fetchUser();
  }, []);

  return (
    <View style={[AccountStyles.container, { padding: 0, paddingVertical: 16 }]}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <Text style={AccountStyles.title}>Account</Text>

      {/* <View style={AccountStyles.fieldContainer}>
        <Text style={AccountStyles.label}>Email</Text>
        <Text style={AccountStyles.value}>******</Text>
      </View> */}

      <View style={AccountStyles.fieldContainer}>
        <Text style={AccountStyles.label}>Name</Text>
        <Text style={AccountStyles.value}>{username}</Text>
      </View>

      {/* <View style={AccountStyles.fieldContainer2}>
        <Text style={AccountStyles.label}>Password</Text>
        <View style={AccountStyles.passwordRow}>
          <Text style={AccountStyles.value}>Ad****</Text>
          {!showPasswordForm && (
            <TouchableOpacity onPress={() => setShowPasswordForm(true)}>
              <Text style={AccountStyles.updateLink}>Update</Text>
            </TouchableOpacity>
          )}
        </View>
      </View> */}

      {showPasswordForm && (
        <ScrollView style={AccountStyles.formContainer}>
          <CustomTextInput
            placeholder="Current password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setPasswordError(text.trim() ? '' : 'Current password is required');
            }}
          />
          {passwordError ? <Text style={LoginStyles.errorText}>{passwordError}</Text> : null}

          <CustomTextInput
            placeholder="New password"
            value={newPassword}
            onChangeText={(text) => {
              setNewPassword(text);
              if (!text.trim()) {
                setNewPasswordError('New password is required');
              } else if (text.length < 6) {
                setNewPasswordError('Password must be at least 6 characters');
              } else {
                setNewPasswordError('');
              }
            }}
            secureTextEntry={secureText}
            showIcon={true}
            iconName={secureText ? 'visibility-off' : 'visibility'}
            onIconPress={() => setSecureText(!secureText)}
            containerStyle={{ marginTop: rHeight(20) }}
          />
          {newPasswordError ? <Text style={LoginStyles.errorText}>{newPasswordError}</Text> : null}

          <CustomTextInput
            placeholder="Confirm new password"
            value={confrompassword}
            onChangeText={(text) => {
              setConfromPassword(text);
              if (!text.trim()) {
                setConfirmPasswordError('Please confirm your password');
              } else if (text !== newPassword) {
                setConfirmPasswordError('Passwords do not match');
              } else {
                setConfirmPasswordError('');
              }
            }}
            secureTextEntry={secureTextc}
            showIcon={true}
            iconName={secureTextc ? 'visibility-off' : 'visibility'}
            onIconPress={() => setSecureTextc(!secureTextc)}
            containerStyle={{ marginTop: rHeight(20) }}
          />
          {confirmPasswordError ? <Text style={LoginStyles.errorText}>{confirmPasswordError}</Text> : null}

          <View style={AccountStyles.buttonRow}>
            <TouchableOpacity
              style={[AccountStyles.button, AccountStyles.cancelButton]}
              onPress={() => {
                setShowPasswordForm(false);
                setPassword('');
                setNewPassword('');
                setConfromPassword('');
                setPasswordError('');
                setNewPasswordError('');
                setConfirmPasswordError('');
              }}
            >
              <Text style={AccountStyles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[AccountStyles.button, AccountStyles.updateButton]}
              onPress={handleUpdate}
            >
              <Text style={AccountStyles.updateText}>Update</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
      <TouchableOpacity
        onPress={() => Logout()}
        style={AccountStyles.logoutContainer}
      >
        <Text style={AccountStyles.cancelText}>Log out</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Account;




{/* <View style={[AccountStyles.container, { padding: 0 }]}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <Text style={AccountStyles.title}>Account</Text>

      <View style={AccountStyles.fieldContainer}>
        <Text style={AccountStyles.label}>Email</Text>
        <Text style={AccountStyles.value}>ataur.ansari@pushpak.ai</Text>
      </View>

      <View style={AccountStyles.fieldContainer}>
        <Text style={AccountStyles.label}>Name</Text>
        <Text style={AccountStyles.value}>{username}</Text>
      </View>

      <View style={AccountStyles.fieldContainer2}>
        <Text style={AccountStyles.label}>Password</Text>
        <View style={AccountStyles.passwordRow}>
          <Text style={AccountStyles.value}>Ad****</Text>
          {!showPasswordForm && (
            <TouchableOpacity onPress={() => setShowPasswordForm(true)}>
              <Text style={AccountStyles.updateLink}>Update</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
      {showPasswordForm && (
        <ScrollView style={AccountStyles.formContainer}>
          <CustomTextInput
            placeholder="Current password"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setPasswordError(text.trim() ? '' : 'Current password is required');
            }}
          />
          {passwordError ? <Text style={LoginStyles.errorText}>{passwordError}</Text> : null}

          <CustomTextInput
            placeholder="New password"
            value={newPassword}
            onChangeText={(text) => {
              setNewPassword(text);
              if (!text.trim()) {
                setNewPasswordError('New password is required');
              } else if (text.length < 6) {
                setNewPasswordError('Password must be at least 6 characters');
              } else {
                setNewPasswordError('');
              }
            }}
            secureTextEntry={secureText}
            showIcon={true}
            iconName={secureText ? 'visibility-off' : 'visibility'}
            onIconPress={() => setSecureText(!secureText)}
            containerStyle={{ marginTop: rHeight(20) }}
          />
          {newPasswordError ? <Text style={LoginStyles.errorText}>{newPasswordError}</Text> : null}

          <CustomTextInput
            placeholder="Confirm new password"
            value={confrompassword}
            onChangeText={(text) => {
              setConfromPassword(text);
              if (!text.trim()) {
                setConfirmPasswordError('Please confirm your password');
              } else if (text !== newPassword) {
                setConfirmPasswordError('Passwords do not match');
              } else {
                setConfirmPasswordError('');
              }
            }}
            secureTextEntry={secureTextc}
            showIcon={true}
            iconName={secureTextc ? 'visibility-off' : 'visibility'}
            onIconPress={() => setSecureTextc(!secureTextc)}
            containerStyle={{ marginTop: rHeight(20) }}
          />
          {confirmPasswordError ? <Text style={LoginStyles.errorText}>{confirmPasswordError}</Text> : null}

          <View style={AccountStyles.buttonRow}>
            <TouchableOpacity
              style={[AccountStyles.button, AccountStyles.cancelButton]}
              onPress={() => {
                setShowPasswordForm(false);
                setPassword('');
                setNewPassword('');
                setConfromPassword('');
                setPasswordError('');
                setNewPasswordError('');
                setConfirmPasswordError('');
              }}
            >
              <Text style={AccountStyles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[AccountStyles.button, AccountStyles.updateButton]}
              onPress={handleUpdate}
            >
              <Text style={AccountStyles.updateText}>Update</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
      <TouchableOpacity style={{
        paddingVertical: 19,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        marginLeft: 18,
        borderColor: COLORS.border_color
      }}>
        <Text style={{
          fontSize:16,
          fontWeight:'600'
        }}>Log out</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => Logout()}
        style={AccountStyles.logoutContainer}
      >
        <Text style={AccountStyles.cancelText}>Log out</Text>
      </TouchableOpacity>
    </View> */}