import { StyleSheet } from 'react-native';
import { rHeight, rWidth } from '../../Utils/Pixals';
import fonts from '../../Utils/Fonts';
import COLORS from '../../Utils/Colors';

const CameraStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 40,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 30,
  },
  captureButton: {
    width: rWidth(70),
    height: rHeight(75),
    borderRadius: 99,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderWidth: 4,
    borderColor: '#fff',
    marginLeft: rWidth(160),
  },
  iconButton: {
    width: rWidth(43),
    height: rHeight(47),
    borderRadius: 99,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    color: COLORS.white,
    fontSize: 10,
    marginTop: rHeight(2),
    fontFamily: fonts.Font_600,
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
});

export default CameraStyles;
