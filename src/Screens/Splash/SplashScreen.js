import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image, StatusBar } from 'react-native';
import { rHeight, rWidth } from '../../Utils/Pixals';
import AsyncStorage from '@react-native-async-storage/async-storage';
const SplashScreen = ({ navigation }) => {
  useEffect(() => {
    checkAuth();
  }, [navigation]);

  const checkAuth = async () => {
    const token = await AsyncStorage.getItem('@UserAuth');

    const timer = setTimeout(() => {
      if (token == null || token == undefined) {
        navigation.replace('Login');
      } else {
        navigation.replace('MainApp');
      }
    }, 2000);
    return () => clearTimeout(timer);


  }


  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <Image
        source={require('../../Assets/cyberabad.png')}
        style={{
          height: rHeight(200),
          width: rWidth(200)
        }}
        resizeMode='contain'
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EAF4FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: rHeight(10),
  },
});

export default SplashScreen;