import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  Linking,
  PermissionsAndroid,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import Geolocation from 'react-native-geolocation-service';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { SetDataSQlite } from '../../SQliteDb/SetDataSQlite';
import RNFS from 'react-native-fs';

const GOOGLE_API = 'AIzaSyAqyljVuFMVERA8o1BshsIssw6376r8jbw';

const Violation = [
  {
    name: 'No helmet',
    icon: require('../../Assets/VilolationType/no-helmet.png')
  },
  {
    name: 'Triple riding',
    icon: require('../../Assets/VilolationType/triplenew.png')
  },
  {
    name: 'No Parking',
    icon: require('../../Assets/VilolationType/new-noparking.png')
  },
  {
    name: 'Wrong side',
    icon: require('../../Assets/VilolationType/wrongside.png')
  },
];

const Cameras = () => {
  const cameraRef = useRef(null);
  const device = useCameraDevice('back');
  const [hasPermission, setHasPermission] = useState(false);
  const [flash, setFlash] = useState('off');
  const [cordinates, setCordinates] = useState({
    latitude: null,
    longitude: null,
  });
  const [address, setAddress] = useState('');
  const [deviceId, setDeviceId] = useState();
  const [cameraReady, setCameraReady] = useState(false);
  const [locationPermission, setLocationPermission] = useState(false);

  // Blink animation value
  const blinkAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    getPermissions();
    setDeviceId(DeviceInfo.getDeviceId());
  }, []);

  const getPermissions = async () => {
    try {
      const cameraStatus = await Camera.requestCameraPermission();
      setHasPermission(cameraStatus === 'authorized' || cameraStatus === 'granted');

      if (Platform.OS === 'android') {
        // Request multiple permissions for Android
        const permissions = [
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        ];

        const grantedPermissions = await PermissionsAndroid.requestMultiple(permissions);

        // Check location permission
        const locationGranted = grantedPermissions[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED;

        if (locationGranted) {
          setLocationPermission(true);
          getCordinates();
        } else {
          setLocationPermission(false);
        }

        // Log storage permission status (for debugging)
        const storageWrite = grantedPermissions[PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE];
        const storageRead = grantedPermissions[PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE];

        console.log('Android Permissions:', {
          location: locationGranted,
          writeStorage: storageWrite === PermissionsAndroid.RESULTS.GRANTED,
          readStorage: storageRead === PermissionsAndroid.RESULTS.GRANTED
        });

      } else {
        Geolocation.getCurrentPosition(
          () => {
            setLocationPermission(true);
            getCordinates();
          },
          (error) => {
            setLocationPermission(false);

            if (error.code === 1) {
              Alert.alert(
                'Location Permission Denied',
                'Please enable location access in settings.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Open Settings',
                    onPress: () => Linking.openURL('app-settings:'),
                  },
                ]
              );
            }
          },
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 10000,
            forceRequestLocation: true,
          }
        );
      }
    } catch (err) {
      console.warn('Permission error:', err);
    }
  };

  const toggleFlash = () => {
    setFlash(prev => (prev === 'on' ? 'off' : 'on'));
  };

  const getCordinates = () => {
    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;
        setCordinates({ latitude, longitude });
        getCurrentAddress(latitude, longitude);
      },
      error => {
        console.error('Geo error:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 10000,
        forceRequestLocation: true,
        showLocationDialog: true,
      },
    );
  };

  const getCurrentAddress = async (latitude, longitude) => {
    try {
      const response = await axios.get(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_API}`,
      );

      if (response?.data?.results?.[0]?.formatted_address) {
        const fetchedAddress = response.data.results[0].formatted_address;
        setAddress(fetchedAddress);
        return fetchedAddress;
      }
    } catch (error) {
      console.error('Address fetch error:', error);
    }
    return '';
  };

  const getCurrentTime = () => {
    return new Date().toISOString();
  };

  const handleCameraInitialized = () => {
    console.log('Camera initialized');
    setCameraReady(true);
  };

  const triggerBlink = () => {
    blinkAnim.setValue(1);
    Animated.timing(blinkAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const capturePhoto = async (violationType) => {
    try {
      if (!cameraReady) {
        Alert.alert('Camera not ready', 'Please wait for the camera to initialize.');
        return;
      }

      if (!hasPermission) {
        Alert.alert('Camera permission required', 'Please allow camera access in settings.');
        return;
      }

      if (!locationPermission) {
        Alert.alert('Location permission required', 'Please allow location access in settings.');
        return;
      }

      if (cameraRef.current) {
        triggerBlink();
        const photo = await cameraRef.current.takePhoto({ flash });
        const imageWithUri = { ...photo, uri: `file://${photo.path}` };
        await SaveDetailsInLocal(imageWithUri, violationType);
      }
    } catch (err) {
      console.error('Photo capture error:', err);
    }
  };

  const SaveDetailsInLocal = async (imageWithUri, violationType) => {
    const getUser = await AsyncStorage.getItem('UserName');

    const timestamp = getCurrentTime();
    let { latitude, longitude } = cordinates;

    if (!latitude || !longitude) {
      try {
        const pos = await new Promise((resolve, reject) =>
          Geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 1000,
          }),
        );
        latitude = pos.coords.latitude;
        longitude = pos.coords.longitude;
      } catch (error) {
        console.warn('Fallback location error:', error);
        latitude = '0';
        longitude = '0';
      }
    }

    let fetchedAddress = address;
    if (!fetchedAddress) {
      fetchedAddress = await getCurrentAddress(latitude, longitude);
    }

    // Create permanent storage path with platform-specific handling
    let permanentImagePath = imageWithUri.uri;

    const getPermanentStoragePath = () => {
      if (Platform.OS === 'android') {
        // For Android: Use external storage for better persistence
        // Falls back to internal storage if external is not available
        return {
          primary: `${RNFS.ExternalStorageDirectoryPath}/CyberhawkApp/Images`,
          fallback: `${RNFS.DocumentDirectoryPath}/CyberhawkApp/Images`
        };
      } else {
        // For iOS: Use Documents directory which persists through app updates
        // and is backed up to iCloud
        return {
          primary: `${RNFS.DocumentDirectoryPath}/CyberhawkApp/Images`,
          fallback: `${RNFS.CachesDirectoryPath}/CyberhawkApp/Images`
        };
      }
    };

    const saveImagePermanently = async (sourcePath, targetDir, fileName) => {
      try {
        // Ensure directory exists
        const dirExists = await RNFS.exists(targetDir);
        if (!dirExists) {
          await RNFS.mkdir(targetDir);
        }

        const targetPath = `${targetDir}/${fileName}`;

        // Check if source file exists
        const sourceExists = await RNFS.exists(sourcePath);
        if (!sourceExists) {
          throw new Error('Source image file does not exist');
        }

        // Copy file to permanent location
        await RNFS.copyFile(sourcePath, targetPath);

        // Verify the copy was successful
        const targetExists = await RNFS.exists(targetPath);
        if (!targetExists) {
          throw new Error('Failed to copy file to target location');
        }

        return `file://${targetPath}`;
      } catch (error) {
        throw error;
      }
    };

    try {
      const storagePaths = getPermanentStoragePath();
      const fileName = `violation_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`;

      // Try primary storage location first
      try {
        permanentImagePath = await saveImagePermanently(imageWithUri.path, storagePaths.primary, fileName);
        console.log(`Image saved to primary storage (${Platform.OS}):`, permanentImagePath);
      } catch (primaryError) {
        console.warn(`Primary storage failed on ${Platform.OS}:`, primaryError.message);

        // Try fallback storage location
        try {
          permanentImagePath = await saveImagePermanently(imageWithUri.path, storagePaths.fallback, fileName);
          console.log(`Image saved to fallback storage (${Platform.OS}):`, permanentImagePath);
        } catch (fallbackError) {
          console.error(`Both storage options failed on ${Platform.OS}:`, fallbackError.message);

          // Final fallback: keep original path
          console.warn('Using original temporary path as final fallback');
          permanentImagePath = imageWithUri.uri;
        }
      }
    } catch (error) {
      console.error('Permanent storage setup failed:', error);
      permanentImagePath = imageWithUri.uri;
    }

    const details = {
      device_id: deviceId,
      username: getUser || '',
      location_text: fetchedAddress || '',
      latitude,
      longitude,
      violation_types: violationType || '',
      roi: '',
      timestamp,
      license_plate_number: '',
      composite_image_path: permanentImagePath,
      composite_original_image: permanentImagePath,
      challan_status: 'New',
      rejection_reason: '',
    };

    try {
      await SetDataSQlite(details, status => {
        if (status) console.log('Data saved:', status);
      });
    } catch (error) {
      console.log('SQLite save error:', error);
    }
  };

  if (!hasPermission || !locationPermission || !device) {
    return (
      <View style={styles.cameraPermission}>
        <Text style={styles.cameraPermissionText}>
          Waiting for camera and location permissions...
        </Text>

        <TouchableOpacity
          onPress={() => getPermissions()}
          style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Retry Permissions</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Top bar with flash */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={toggleFlash} style={styles.flashButton}>
          <Icon name={flash === 'on' ? 'flash-on' : 'flash-off'} size={28} color="#fff" />
          <Text style={styles.flashText}>{flash === 'on' ? 'On' : 'Off'}</Text>
        </TouchableOpacity>
      </View>

      {/* Top black area */}
      <View style={styles.topBlackArea} />

      {/* Camera preview - centered with fixed aspect ratio */}
      <View style={styles.cameraWrapper}>
        <Camera
          device={device}
          isActive={true}
          ref={cameraRef}
          photo={true}
          style={StyleSheet.absoluteFill}
          onInitialized={handleCameraInitialized}
        />
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: 'white', opacity: blinkAnim },
          ]}
        />

        {/* Violation capture buttons overlaid on camera */}
        <View style={styles.buttonOverlay}>
          <View style={styles.leftButtonGroup}>
            {Violation.slice(0, 2).map((item, index) => {
              const iconStyle = [
                styles.violenceicon,
                item.name === 'No helmet' && { width: 35, height: 35 }
              ];
              return (
                <TouchableOpacity
                  key={`left-${index}`}
                  activeOpacity={0.7}
                  style={[styles.button, { marginBottom: 15 }]}
                  onPress={() => capturePhoto(item?.name)}
                >
                  <Image
                    source={item.icon}
                    style={iconStyle}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.rightButtonGroup}>
            {Violation.slice(2, 4).map((item, index) => {
              return (
                <TouchableOpacity
                  key={`right-${index}`}
                  activeOpacity={0.7}
                  style={[styles.button, { marginBottom: 15 }]}
                  onPress={() => capturePhoto(item?.name)}
                >
                  <Image
                    source={item?.icon}
                    style={styles.violenceicon}
                    resizeMode="contain"
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

      {/* Bottom black area */}
      <View style={styles.bottomBlackArea}>
        <TouchableOpacity
          activeOpacity={0.7}
          style={styles.normalCaptureButton}
          onPress={() => capturePhoto('')}
        >
          <View style={styles.captureButtonInner} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default Cameras;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingTop: 50,
    paddingHorizontal: 15,
    zIndex: 10,
  },
  topBlackArea: {
    flex: 1,
    backgroundColor: '#000',
    minHeight: 100,
  },
  cameraWrapper: {
    width: '100%',
    aspectRatio: 3 / 4, // Standard camera aspect ratio (4:3 rotated)
    backgroundColor: '#000',
    position: 'relative',
  },
  bottomBlackArea: {
    flex: 1,
    backgroundColor: '#000',
    minHeight: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },
  normalCaptureButton: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderWidth: 4,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  captureButtonInner: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: '#fff',
  },
  flashButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flashText: {
    color: '#fff',
    fontSize: 14,
    marginLeft: 8,
  },
  cameraPermission: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  cameraPermissionText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
    marginBottom: 20,
  },
  retryButton: {
    justifyContent: 'center',
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 30,
    backgroundColor: '#2196F3',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  leftButtonGroup: {
    position: 'absolute',
    left: 20,
    bottom: 30,
  },
  rightButtonGroup: {
    position: 'absolute',
    right: 20,
    bottom: 30,
  },
  button: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 32.5,
    width: 65,
    height: 65,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  violenceicon: {
    height: 42,
    width: 42,
  }
});