import { StyleSheet } from 'react-native';
import { rWidth, rHeight } from '../../Utils/Pixals';
import COLORS from '../../Utils/Colors';
import fonts from '../../Utils/Fonts';

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  touchable: {
    alignItems:'flex-start',
    position: 'absolute',
    top: 20,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingVertical: 4,
    paddingHorizontal: 15,
    borderRadius: 4,
    zIndex: 10,
  },
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#fff',
  },
  content: {
    paddingBottom: 20,
    // paddingTop: 10,
  },
  contentPadding: {
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: rHeight(20),
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: fonts.Font_500,
    marginLeft: rWidth(8),
  },
  scrollContainer1: {
    alignItems: 'center',
    height: rHeight(253),
  },
  label: {
    fontSize: 14,
    color: '#000',
    fontFamily: fonts.Font_400,
    paddingVertical: 10,
  },
  sectionLabel: {
    fontSize: 16,
    fontFamily: fonts.Font_500,
    color: COLORS.button_color,
  },
  sectionHeaderContainer: {
    paddingHorizontal: rWidth(16),
    paddingTop: rHeight(12),
  },
  underline: {
    borderBottomWidth: 1,
    borderColor: '#ddd',
    marginTop: 2,
    marginBottom: 8,
    width: '100%',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  imageContainer: {
    // width: '98%',
    // height: rHeight(243),
    // marginTop: 18,
    // borderRadius: 6,
    // overflow: 'hidden',
    // position: 'relative',
    alignItems: 'center',
    // paddingBottom: 20
  },
  mainImage: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  scrollContainer1: {
    alignItems: 'center',
    height: rHeight(243),
  },
  rectangle: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'red',
    backgroundColor: 'transparent',
    zIndex: 5,
    // elevation: 5,
  },
  statusBadge: {
    backgroundColor: '#2D57FF',
    borderRadius: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  statusText: {
    color: '#FFF',
    fontSize: 11,
    fontFamily: fonts.Font_400,
  },
  chipGroup: {
    flex: 1,
    marginRight: 12,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 5,
  },
  chip: {
    backgroundColor: '#C5C7FF',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 5,
    marginRight: 5,
    marginBottom: 5,
  },
  chipText: {
    fontSize: 14,
    color: '#000',
  },
  editLink: {
    color: '#191A1A',
    fontSize: 14,
    fontFamily: fonts.Font_500,
    textDecorationLine: 'underline',
    paddingVertical: 10,
  },
  buttonGroup: {
    marginTop: 50,
  },
});
