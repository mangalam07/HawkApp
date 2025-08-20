import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { rHeight, rWidth } from '../Utils/Pixals';
import COLORS from '../Utils/Colors';
import fonts from '../Utils/Fonts';

const CustomButton = ({
  title,
  onPress,
  buttonStyle,
  textStyle,
  disabled = false,
  loading
}) => {
  return (
    <TouchableOpacity
      style={[styles.button, buttonStyle, disabled && styles.disabled]}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={disabled}
    >
      {
        loading ?
          <ActivityIndicator />
          :
          <Text style={[styles.buttonText, textStyle]}>{title}</Text>
      }
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    width: '100%',
    height: rHeight(60),
    backgroundColor: COLORS.button_color,
    borderRadius: rWidth(12),
    justifyContent: 'center',
    alignItems: 'center',

  },
  buttonText: {
    color: '#fff',
    fontSize: rHeight(17),
    fontFamily: fonts.Font_400,
  },
  disabled: {
    backgroundColor: '#ccc',
  },
});

export default CustomButton;
