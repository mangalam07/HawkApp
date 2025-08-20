import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  Dimensions,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import ViewShot from 'react-native-view-shot';
import { useNavigation } from '@react-navigation/native';
import CustomButton from '../../Components/CustomButton';
import ViolationEditModal from '../../Components/ViolationEditModal';
import styles from '../ViolationDetails/DetailsStyles';
import { rHeight } from '../../Utils/Pixals';
import moment from 'moment';
import { UpdateDataSQLite } from '../../SQliteDb/UpdateDataSQLite';
import { GetDataSQlite } from '../../SQliteDb/GetDataSQlite';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FocusOverlay from '../../Components/FocusOverlay';
import Snackbar from 'react-native-snackbar';
import RNFS from 'react-native-fs';
import AccountStyles from '../Account/AccountStyles';
import { getViolationById, getViolationByLabel, convertLegacyToId } from '../../Utils/ViolationTypes';

const Details = ({ route }) => {
  const details = route?.params;
  const navigation = useNavigation();
  const violationData = details;
  const [showModal, setShowModal] = useState(false);
  const viewShotRef = useRef();
  const [imageLayout, setImageLayout] = useState(null);
  const [overlayRect, setOverlayRect] = useState(null);
  const [showOverlay, setShowOverlay] = useState(false);
  const [saveUpdateloading, setSaveUpdateloading] = useState(false);
  const [uploadloading, setUploadloading] = useState(false);
  const [rejectloading, setRejectloading] = useState(false);
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [actualImageDimensions, setActualImageDimensions] = useState({
    width: 3072,
    height: 4096
  });
  const screenWidth = Dimensions.get('window').width;
  const aspectRatio = actualImageDimensions.width / actualImageDimensions.height; // 0.75
  // Get actual image dimensions
  useEffect(() => {
    const getImageDimensions = () => {
      const imageUri = showOverlay
        ? details?.composite_original_image
        : details?.composite_image_path;

      if (imageUri) {
        Image.getSize(
          imageUri,
          (width, height) => {
            //console.log('Actual image dimensions:', { width, height });
            setActualImageDimensions({ width, height });
          },
          (error) => {
            //console.log('Failed to get image dimensions:', error);
            // Fallback to default dimensions
            setActualImageDimensions({ width: 3072, height: 4096 });
          }
        );
      }
    };

    getImageDimensions();
  }, [showOverlay, details?.composite_original_image, details?.composite_image_path]);
  // Enhanced violation mapping that handles both legacy and new violation types
  const initialViolations = violationData.violation_types
    .split(',')
    .map(label => label.trim())
    .map(label => {
      // First try to find by exact label match
      let violation = getViolationByLabel(label);

      // If not found, try legacy mapping
      if (!violation) {
        const legacyId = convertLegacyToId(label);
        if (legacyId) {
          violation = getViolationById(legacyId);
        }
      }

      return violation;
    })
    .filter(Boolean);

  const [selectedViolations, setSelectedViolations] = useState(initialViolations);

  const formattedDate = moment(details?.timestamp).format('DD/MMM/YYYY | h:mm A');


  const getNextItemById = async (currentId) => {
    try {
      const allData = await GetDataSQlite();
      const sortedData = allData.sort((a, b) => b.Id - a.Id);
      const currentIndex = sortedData.findIndex(item => item.Id === currentId);
      if (currentIndex !== -1 && currentIndex < sortedData.length - 1) {
        return sortedData[currentIndex + 1];
      }
      return null;
    } catch (error) {
      console.error('Error fetching next item:', error);
      return null;
    }
  }

  const SaveAndClose = async () => {
    setSaveUpdateloading(true);
    const getUser = await AsyncStorage.getItem('UserName');

    let roi = '';
    let imageUri = violationData?.composite_image_path ?? '';

    // Only set ROI if overlayRect has been updated by user interaction
    if (overlayRect) {
      const { x, y, w, h } = overlayRect;
      if (
        typeof x === 'number' &&
        typeof y === 'number' &&
        typeof w === 'number' &&
        typeof h === 'number'
      ) {
        // Use the already converted coordinates from FocusOverlay
        roi = `${Math.round(x)},${Math.round(y)},${Math.round(w)},${Math.round(h)}`;

        // If overlay was used, capture the edited image
        try {
          if (!viewShotRef.current) {
            Snackbar.show({
              text: "⚠️ Screenshot component not ready.",
              duration: Snackbar.LENGTH_LONG,
              backgroundColor: 'black',
              textColor: 'white',
            });
            setSaveUpdateloading(false);
            return;
          }

          const uri = await viewShotRef.current.capture();
          if (!uri) throw new Error('No URI returned from capture');
          const cleanPath = uri.replace('file://', '').trim();
          const fileExists = await RNFS.exists(cleanPath);

          if (fileExists) {
            const fileName = `edited_image_${Date.now()}.jpg`;
            const destPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
            await RNFS.copyFile(cleanPath, destPath);
            imageUri = `file://${destPath}`;
          } else {
            throw new Error('Captured file does not exist');
          }
        } catch (error) {
          console.error('❌ Error during image capture:', error);
          Snackbar.show({
            text: '⚠️ Failed to capture image. Please try again.',
            duration: Snackbar.LENGTH_LONG,
            backgroundColor: 'black',
            textColor: 'white',
          });
          setSaveUpdateloading(false);
          return;
        }
      }
    }
    // If no overlayRect, roi remains empty string

    // ✅ Validate violation types
    if (selectedViolations.length === 0) {
      Snackbar.show({
        text: '⚠️ Please select at least one type of violation.',
        duration: Snackbar.LENGTH_LONG,
        backgroundColor: 'black',
        textColor: 'white',
      });
      setSaveUpdateloading(false);
      return;
    }

    const updatedDetails = {
      ...violationData,
      username: getUser || '',
      roi, // Will be either the calculated ROI string or empty string
      violation_types: selectedViolations.map(v => v.label).join(', '),
      composite_image_path: imageUri,
      challan_status: 'New',
    };
    await UpdateDataSQLite(violationData.Id, updatedDetails, (status) => {
      setSaveUpdateloading(false);
      if (status) {
        //console.log('✅ Saved to SQLite');
        setShowOverlay(false);
        navigation.replace('MainApp');
      }
    });
  };
  const UploadData = async () => {
    const getUser = await AsyncStorage.getItem('UserName');
    const token = await AsyncStorage.getItem('@UserAuth');

    let roi = '';
    let imageUri = violationData?.composite_image_path ?? '';

    // Check if overlayRect is null - if null use violationData?.roi, else use overlayRect value
    if (overlayRect === null) {
      roi = violationData?.roi ?? '';
    } else {
      const { x, y, w, h } = overlayRect;
      if (
        typeof x === 'number' &&
        typeof y === 'number' &&
        typeof w === 'number' &&
        typeof h === 'number'
      ) {
        roi = `${Math.round(x)},${Math.round(y)},${Math.round(w)},${Math.round(h)}`;

        // If overlay was used, capture the edited image
        try {
          if (!viewShotRef.current) {
            Snackbar.show({
              text: "⚠️ Screenshot component not ready.",
              duration: Snackbar.LENGTH_LONG,
              backgroundColor: 'black',
              textColor: 'white',
            });
            return;
          }

          const uri = await viewShotRef.current.capture();
          if (!uri) throw new Error('No URI returned from capture');
          const cleanPath = uri.replace('file://', '').trim();
          const fileExists = await RNFS.exists(cleanPath);

          if (fileExists) {
            const fileName = `edited_image_${Date.now()}.jpg`;
            const destPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
            await RNFS.copyFile(cleanPath, destPath);
            imageUri = `file://${destPath}`;
          } else {
            throw new Error('Captured file does not exist');
          }
        } catch (err) {
          console.error('❌ Error during image capture or ROI:', err);
          Snackbar.show({
            text: "⚠️ Failed to capture image or ROI.",
            duration: Snackbar.LENGTH_LONG,
            backgroundColor: 'black',
            textColor: 'white',
          });
          return;
        }
      } else {
        roi = violationData?.roi ?? '';
      }
    }

    // Validate ROI for upload (upload requires ROI)
    if (!roi || roi.trim() === '') {
      Snackbar.show({
        text: '⚠️ ROI missing. Please draw a region before uploading.',
        duration: Snackbar.LENGTH_LONG,
        backgroundColor: 'black',
        textColor: 'white',
      });
      return;
    }

    if (selectedViolations.length === 0) {
      Snackbar.show({
        text: '⚠️ Select at least one violation.',
        duration: Snackbar.LENGTH_LONG,
        backgroundColor: 'black',
        textColor: 'white',
      });
      return;
    }

    setUploadloading(true);

    try {
      const updateDetails = {
        ...violationData,
        username: getUser || '',
        roi,
        violation_types: selectedViolations.map(v => v.label).join(', '),
        composite_image_path: imageUri,
        challan_status: 'Raised',
      };

      const formData = new FormData();
      formData.append('image', {
        uri: violationData?.composite_original_image,
        name: `violation_${violationData.Id}.jpg`,
        type: 'image/jpeg',
      });
      formData.append('deviceid', violationData.device_id || '');
      formData.append('location', violationData.location_text || '');
      formData.append('latitude', violationData.latitude?.toString() || '');
      formData.append('longitude', violationData.longitude?.toString() || '');
      formData.append('violationType', updateDetails.violation_types);
      formData.append('username', getUser || '');
      formData.append('roi', roi);

      console.log('formData', formData);

      // Make POST request
      const response = await axios.post('https://cyberhawk.pushpak.cloud/api/upload/violation/', formData, {
        headers: {
          'Authorization': `${'Bearer'} ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        timeout: 20000,
      }
      );

      if (response.status === 200) {
        await UpdateDataSQLite(violationData.Id, updateDetails, async (status) => {
          setUploadloading(false);
          if (status) {
            // Only after API and DB update success, get next item
            const nextItem = await getNextItemById(violationData.Id);
            if (nextItem) {
              navigation.replace('Details', nextItem);
            } else {
              navigation.reset({
                index: 0,
                routes: [{ name: 'MainApp' }],
              });
            }
          } else {
            navigation.reset({
              index: 0,
              routes: [{ name: 'MainApp' }],
            });
          }
        });
      }
    } catch (error) {
      setUploadloading(false);
      Alert.alert('Detection Error', 'No license plate found. Adjust the marked area.');
    }
  };

  const RejectData = async () => {
    setRejectloading(true);
    const getUser = await AsyncStorage.getItem('UserName');

    let roi = '';
    let imageUri = violationData?.composite_image_path ?? '';

    try {
      // ✅ Only capture if overlay is shown and overlayRect exists
      if (overlayRect) {
        const uri = await viewShotRef.current.capture();
        const cleanPath = uri.replace('file://', '').trim();
        const fileExists = await RNFS.exists(cleanPath);

        if (fileExists) {
          const fileName = `edited_image_${Date.now()}.jpg`;
          const destPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
          await RNFS.copyFile(cleanPath, destPath);
          imageUri = `file://${destPath}`;
        }

        const { x, y, w, h } = overlayRect;
        // Use the already converted coordinates from FocusOverlay (calculated in ImageUtils)
        roi = `${Math.round(x)},${Math.round(y)},${Math.round(w)},${Math.round(h)}`;
        console.log('� RejectData ROI:', roi);
      }
    } catch (error) {
      console.error('❌ Error during reject image capture/ROI:', error);
    }

    const updatedDetails = {
      ...violationData,
      username: getUser || '',
      roi,
      violation_types: selectedViolations.map(v => v.label).join(', '),
      composite_image_path: imageUri,
      challan_status: 'Rejected',
    };

    await UpdateDataSQLite(violationData.Id, updatedDetails, (status) => {
      setRejectloading(false);
      if (status) {
        //console.log('✅ Rejected and saved to SQLite');
        setShowOverlay(false);
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainApp' }],
        });
      }
    });
  };

  const IsFirstTimeEdit = violationData?.composite_image_path == violationData?.composite_original_image;

  const originalWidth = Platform.OS === 'android' ? actualImageDimensions.width * 2 : actualImageDimensions.width;
  const originalHeight = Platform.OS === 'android' ? actualImageDimensions.height * 2 : actualImageDimensions.height;

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <View style={styles.header}>
        <TouchableOpacity
          style={{
            top: 10,
            paddingLeft: 10,
            flexDirection: 'row',
            alignItems: 'center',
            height: 60,
            justifyContent: 'center'
          }}
          onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={24} color="#000" style={{ marginTop: rHeight(2) }} />
          <Text style={styles.headerTitle}>Violations</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        scrollEnabled={scrollEnabled} // control scroll lock
      >

        <ViewShot
          ref={viewShotRef}
          options={{ format: 'jpg', quality: 0.9 }}
        >
          {
            showOverlay ? (
              <Image
                source={{ uri: details?.composite_original_image }}
                style={{
                  width: screenWidth,
                  height: screenWidth / aspectRatio,
                }}
                resizeMode='contain'
                onLayout={(event) => {
                  const { width, height } = event.nativeEvent.layout;
                  setImageLayout({ width, height });
                }}
              />
            ) : (
              <Image
                source={{ uri: details?.composite_image_path }}
                style={{
                  width: screenWidth,
                  height: screenWidth / aspectRatio,
                }}
                resizeMode='contain'
                onLayout={(event) => {
                  const { width, height } = event.nativeEvent.layout;
                  setImageLayout({ width, height });
                }}
              />
            )
          }

          {IsFirstTimeEdit && violationData.challan_status !== 'Rejected' ? (
            <FocusOverlay
              containerWidth={imageLayout?.width}
              containerHeight={imageLayout?.height}
              originalWidth={originalWidth}
              originalHeight={originalHeight}
              allowDrag={true}
              cornerColor="#FFFF"
              onChange={(updated) => {
                setOverlayRect(updated);
              }}
              onTouchStart={() => {
                if (Platform.OS === 'ios') setScrollEnabled(false);
              }}
              onTouchEnd={() => {
                if (Platform.OS === 'ios') setScrollEnabled(true);
              }}
              onTouchCancel={() => {
                if (Platform.OS === 'ios') setScrollEnabled(true);
              }}
            />
          ) : (
            imageLayout &&
            showOverlay &&
            violationData.challan_status !== 'Raised' &&
            violationData.challan_status !== 'Rejected' && (
              <FocusOverlay
                containerWidth={imageLayout?.width}
                containerHeight={imageLayout?.height}
                originalWidth={originalWidth}
                originalHeight={originalHeight}
                allowDrag={true}
                cornerColor="#FFFF"
                onChange={(updated) => {
                  setOverlayRect(updated);
                }}
                onTouchStart={() => {
                  if (Platform.OS === 'ios') setScrollEnabled(false);
                }}
                onTouchEnd={() => {
                  if (Platform.OS === 'ios') setScrollEnabled(true);
                }}
                onTouchCancel={() => {
                  if (Platform.OS === 'ios') setScrollEnabled(true);
                }}
              />
            )
          )}

        </ViewShot>
        {!IsFirstTimeEdit && violationData.challan_status === 'New' && (
          <TouchableOpacity
            style={styles.touchable}
            onPress={() => setShowOverlay(prev => !prev)}>
            <Text style={{ color: '#fff', fontSize: 12 }}>
              {showOverlay ? 'Hide Overlay' : 'Edit'}
            </Text>
          </TouchableOpacity>
        )}
        <View style={styles.scrollContainer}>
          <View style={styles.sectionHeaderContainer}>
            <Text style={styles.sectionLabel}>Device ID / Status</Text>
          </View>
          <View style={styles.contentPadding}>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>{violationData.device_id}</Text>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                      violationData.challan_status === 'Raised'
                        ? '#00B909'
                        : violationData.challan_status === 'Rejected'
                          ? '#FD0000'
                          : '#2D57FF',
                  },
                ]}
              >
                <Text style={styles.statusText}>{violationData.challan_status}</Text>
              </View>
            </View>
          </View>
          <View style={styles.underline} />

          <View style={styles.sectionHeaderContainer}>
            <Text style={styles.sectionLabel}>Violation Type</Text>
          </View>
          <View style={[styles.rowBetween, styles.contentPadding]}>
            <View style={styles.chipGroup}>
              <View style={styles.chips}>
                {selectedViolations.length > 0 ? (
                  selectedViolations.map((item) => (
                    <View key={item.id} style={styles.chip}>
                      <Text style={styles.chipText}>{item.label}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.label}> --</Text>
                )}
              </View>
            </View>
            <TouchableOpacity
              disabled={violationData.challan_status !== 'New'}
              onPress={() => setShowModal(true)}
            >
              <Text
                style={[
                  styles.editLink,
                  violationData.challan_status !== 'New' && { color: '#ccc' },
                ]}
              >
                Edit
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.underline} />

          <View style={styles.sectionHeaderContainer}>
            <Text style={styles.sectionLabel}>Date</Text>
          </View>
          <View style={styles.contentPadding}>
            <Text style={styles.label}>{formattedDate}</Text>
          </View>
          <View style={styles.underline} />

          <View style={styles.sectionHeaderContainer}>
            <Text style={styles.sectionLabel}>Location</Text>
          </View>
          <View style={styles.contentPadding}>
            <Text style={styles.label}>{violationData.location_text}</Text>
          </View>
          <View style={styles.underline} />

          {violationData.challan_status === 'New' && (
            <View style={[styles.buttonGroup, styles.contentPadding]}>
              <View style={[AccountStyles.buttonRow, { marginBottom: 15 }]}>
                <TouchableOpacity
                  onPress={() => RejectData()}
                  style={[AccountStyles.button, AccountStyles.cancelButton, { borderColor: 'red' }]}
                >
                  {
                    rejectloading ?
                      <ActivityIndicator color={'red'} />
                      :
                      <Text style={[AccountStyles.cancelText, { color: 'red' }]}>Reject</Text>
                  }
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => SaveAndClose()}
                  style={[AccountStyles.button, AccountStyles.cancelButton, { borderColor: '#000' }]}
                >
                  {
                    saveUpdateloading ?
                      <ActivityIndicator color={'#000'} />
                      :
                      <Text style={[AccountStyles.cancelText, { color: '#000' }]}>Save</Text>
                  }
                </TouchableOpacity>
              </View>
              <CustomButton
                title="Upload & Next"
                onPress={() => UploadData()}
                buttonStyle={{ backgroundColor: '#000', marginBottom: 12 }}
                textStyle={{ color: '#fff' }}
                loading={uploadloading}
              />
            </View>
          )}
        </View>

        <ViolationEditModal
          visible={showModal}
          onClose={() => setShowModal(false)}
          selectedItems={selectedViolations.map((v) => v.id)}
          onUpdate={(newSelectedIds) => {
            const updated = newSelectedIds.map(id => getViolationById(id)).filter(Boolean);
            setSelectedViolations(updated);
          }}
        />
      </ScrollView>
    </View>
  );
};

export default Details;