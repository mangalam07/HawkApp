import { StyleSheet } from 'react-native';
import { rHeight, rWidth } from '../../Utils/Pixals';
import fonts from '../../Utils/Fonts';
import COLORS from '../../Utils/Colors';

const AccountStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontFamily: fonts.Font_700,
    marginTop: rHeight(36),
    color: COLORS.button_color,
    marginBottom: rHeight(20),
    marginLeft: rWidth(16)
  },
  fieldContainer: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border_color,
    paddingVertical: 12,
    marginLeft: rWidth(16)
  },
  fieldContainer2: {

    paddingVertical: 12,
    marginLeft: rWidth(16)
  },
  label: {
    fontSize: 16,
    color: COLORS.button_color,
    fontFamily: fonts.Font_600
  },
  value: {
    fontSize: 14,
    color: COLORS.button_color,
    fontFamily: fonts.Font_400,
    marginTop: 4,
  },
  passwordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  updateLink: {
    fontSize: 14,
    color: COLORS.button_color,
    fontFamily: fonts.Font_600,
    textDecorationLine: 'underline',
    marginRight: rWidth(16)
  },
  formContainer: {
    padding: 16
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: rHeight(40),
  },
  button: {
    width: rWidth(166),
    height: rHeight(50),
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
    color: COLORS.button_color,

  },
  updateButton: {
    backgroundColor: COLORS.button_color,
  },
  cancelText: {
    fontSize: 17,
    color: COLORS.button_color,
    fontFamily: fonts.Font_600,
  },
  updateText: {
    fontSize: 17,
    color: COLORS.white,
    fontFamily: fonts.Font_600,
  },
  logoutContainer: {
    position: 'absolute',
    top: 690,
    bottom: rHeight(10),
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    width: rWidth(360),
    height: rHeight(50),
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.button_color,
  }
})
export default AccountStyles;