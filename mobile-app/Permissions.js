import {Alert, Platform} from 'react-native';
import {
  check,
  PERMISSIONS,
  RESULTS,
  request,
  openSettings,
} from 'react-native-permissions';

export const isIOS = Platform.OS === 'ios';

function showAlert(msg) {
  Alert.alert('', msg, [
    {
      text: 'Cancel',
      onPress: () => console.log('Cancel Pressed'),
      style: 'cancel',
    },
    {
      text: 'Settings',
      onPress: () => {
        openSettings().catch(() => console.warn('cannot open settings'));
      },
    },
  ]);
}

// check() resolves to a single RESULTS string (RESULTS.GRANTED, RESULTS.DENIED,
// ...), not an object. First consult the current status; only prompt the user
// when the permission is not yet granted and can still be requested.
async function requestIfNeeded(permission) {
  const status = await check(permission);
  if (status === RESULTS.GRANTED) {
    return true;
  }
  if (status === RESULTS.UNAVAILABLE || status === RESULTS.BLOCKED) {
    return false;
  }
  const requestResult = await request(permission);
  return requestResult === RESULTS.GRANTED;
}

const hasCameraPermission = async (withAlert = true) => {
  try {
    const permission = isIOS
      ? PERMISSIONS.IOS.CAMERA
      : PERMISSIONS.ANDROID.CAMERA;
    const granted = await requestIfNeeded(permission);
    if (!granted && withAlert) {
      showAlert(
        'Permission not granted for camera. You will not be able to use the camera in this application.',
      );
    }
    return granted;
  } catch (error) {
    console.log(error);
    return false;
  }
};

const hasPhotoPermission = async (withAlert = true) => {
  try {
    const permission = isIOS
      ? PERMISSIONS.IOS.PHOTO_LIBRARY
      : PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE;
    const granted = await requestIfNeeded(permission);
    if (!granted && withAlert) {
      showAlert(
        'Permission not granted for photos. You will not be able to get photos in this application.',
      );
    }
    return granted;
  } catch (error) {
    console.log(error);
    return false;
  }
};

const PermissionsService = {
  hasCameraPermission,
  hasPhotoPermission,
};

export default PermissionsService;
