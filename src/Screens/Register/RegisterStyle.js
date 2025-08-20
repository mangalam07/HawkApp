import { StyleSheet } from 'react-native';
import { rHeight,rWidth } from '../../Utils/Pixals';
import fonts from '../../Utils/Fonts';
import COLORS from '../../Utils/Colors';
const RegisterStyles = StyleSheet.create({
    title :{
         fontSize: rHeight(17),
   color:COLORS.button_color,
   fontFamily:fonts.Font_400,
    marginLeft:rWidth(130)
    },
    inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: COLORS.border_color,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: rHeight(12),
    height: rHeight(50),
    marginTop:rHeight(18)
  },
  countryCode: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: rWidth(8),
  },
   flag: {
    width: rWidth(24),
    height: rHeight(16),
    resizeMode: 'contain',
    marginRight: rWidth(4),
  },
   codeText: {
    fontSize: 15,
    fontFamily:fonts.Font_500,
    color:COLORS.placeholder_color
  },
   input: {
    flex: 1,
    fontSize: 16,
  },
})
export default RegisterStyles;