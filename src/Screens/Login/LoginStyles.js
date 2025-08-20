import { StyleSheet } from 'react-native';
import { rHeight, rWidth } from '../../Utils/Pixals';
import fonts from '../../Utils/Fonts';
import COLORS from '../../Utils/Colors';
const LoginStyles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 20,
  },
  image: {
    height: rHeight(101),
    width: rWidth(200),
    alignSelf: 'center',
    marginTop: rHeight(99)
  },
  logo: {
    fontSize: 20,
    fontWeight: 'bold',
    alignSelf: 'center',
  },
  welcome: {
    fontSize: 26,
    fontFamily: fonts.Font_700,
    textAlign: 'center',
    marginTop: rHeight(16)
  },
  loginButton: {
    backgroundColor: '#000',
    padding: 14,
    borderRadius: 6,
    marginTop: 20,
  },
  loginText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 12,
    fontFamily: fonts.Font_600
  },
  forgotText: {
    color: COLORS.placeholder_color,
    textAlign: 'right',
    marginTop: rHeight(10),
    fontSize: 12,
    fontFamily: fonts.Font_400
  },
  errorText: {
    color: 'red',
    marginLeft: rHeight(5),
    fontSize: 14,
    fontFamily: fonts.Font_400,
  },
  registerText: {
    fontSize: 14,
    fontFamily: fonts.Font_400,
    color: COLORS.placeholder_color,
  },
  _con1: {
    marginTop: rHeight(220),
    alignSelf: 'center'
  },
  _con: {
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center'
  },
  blackBar: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraWrapper: {
    width: '100%',
    aspectRatio: 0.8, // or use actual photo ratio if known
    backgroundColor: '#000',
  },

  camera: {
    flex: 1,
  },

})
export default LoginStyles;
