import { StyleSheet } from 'react-native';
import { rHeight,rWidth } from '../../Utils/Pixals';
import fonts from '../../Utils/Fonts';
import COLORS from '../../Utils/Colors';
const ForgotStyles = StyleSheet.create({
_con:{
    flexDirection:'row',
    // justifyContent:'center',
    alignItems:'center',
    marginTop:rHeight(25)
},
 title: {
    fontSize: rHeight(17),
   color:COLORS.button_color,
   fontFamily:fonts.Font_400,
    marginLeft:rWidth(90)
  },
  description: {
   fontFamily:fonts.Font_500,
    fontSize: 16,
    color: COLORS.button_color,
  marginTop:rHeight(30)
  },
})
export default ForgotStyles;
