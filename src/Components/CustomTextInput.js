import React from 'react';
import { View, TextInput, StyleSheet, Text, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { rWidth,rHeight } from '../Utils/Pixals';
import COLORS from '../Utils/Colors';
import fonts from '../Utils/Fonts';
const CustomTextInput = ({
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  iconName,
  onIconPress,
  showIcon = false,
  containerStyle,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={COLORS.placeholder_color}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
      />
      {showIcon && (
        <TouchableOpacity onPress={onIconPress} style={styles.iconWrapper}>
          <Icon name={iconName} size={20} color="#888" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width:'100%',
    borderColor:COLORS.border_color,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal:rWidth(15),
    height:rHeight(54),
    flexDirection: 'row',
    alignItems: 'center',
 
  },
  input: {
    flex: 1,
    color: COLORS.black,
     fontSize:15,
  fontFamily:fonts.Font_400
  },
  iconWrapper: {
    paddingHorizontal: rWidth(6),
  },
});
export default CustomTextInput;