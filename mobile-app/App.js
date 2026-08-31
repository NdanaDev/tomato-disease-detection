import React, {useState} from 'react';
import {
  SafeAreaView,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  Platform,
  Dimensions,
  useColorScheme,
  View,
  TouchableOpacity,
  ImageBackground,
  ScrollView,
  Button,
} from 'react-native';
import axios from 'axios';
import Config from 'react-native-config';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {Colors} from 'react-native/Libraries/NewAppScreen';
import PermissionsService, {isIOS} from './Permissions';
import bgImage from './images/bg.png';
import cleanImage from './images/clean.png';
import cameraImage from './images/camera.png';
import galleryImage from './images/gallery.png';

axios.interceptors.request.use(
  config => {
    config.headers = config.headers || {};
    config.headers.Accept = 'application/json';
    // Do not force application/json on multipart FormData uploads: the
    // prediction endpoint expects a multipart body with an image file.
    // Manually setting Content-Type suppresses the boundary header and the
    // server (FastAPI UploadFile) can no longer parse the request.
    if (!(config.data instanceof FormData)) {
      config.headers['Content-Type'] = 'application/json';
    }
    config.url = configureUrl(config.url);
    return config;
  },
  error => error,
);

export const {height, width} = Dimensions.get('window');

export const configureUrl = url => {
  let authUrl = url;
  if (url && url[url.length - 1] === '/') {
    authUrl = url.substring(0, url.length - 1);
  }
  return authUrl;
};

export const fonts = {
  Bold: {fontFamily: 'Roboto-Bold'},
};

const options = {
  mediaType: 'photo',
  quality: 1,
  width: 256,
  height: 256,
  includeBase64: true,
};

const App = () => {
  const [result, setResult] = useState('');
  const [label, setLabel] = useState('');
  const [treatments, setTreatments] = useState([]);
  const [prevention, setPrevention] = useState([]);
  const [description, setDescription] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const isDarkMode = useColorScheme() === 'dark';
  const [image, setImage] = useState('');
  const backgroundStyle = {
    backgroundColor: isDarkMode ? Colors.darker : Colors.lighter,
  };

  const getPredication = async params => {
    return new Promise((resolve, reject) => {
      var bodyFormData = new FormData();
      bodyFormData.append('file', params);
      const url = Config.URL;
      return axios
        .post(url, bodyFormData)
        .then(response => {
          resolve(response);
        })
        .catch(error => {
          setLabel('Failed to detect');
          reject('err', error);
        });
    });
  };

  const manageCamera = async type => {
    try {
      if (!(await PermissionsService.hasCameraPermission())) {
        return [];
      } else {
        if (type === 'Camera') {
          openCamera();
        } else {
          openLibrary();
        }
      }
    } catch (err) {
      console.log(err);
    }
  };

  const openCamera = async () => {
    launchCamera(options, async response => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.error) {
        console.log('ImagePicker Error: ', response.error);
      } else if (response.customButton) {
        console.log('User tapped custom button: ', response.customButton);
      } else {
        const uri = response?.assets[0]?.uri;
        const path = Platform.OS !== 'ios' ? uri : 'file://' + uri;
        getResult(path, response);
      }
    });
  };

  const clearOutput = () => {
    setResult('');
    setImage('');
    setLabel('');
    setTreatments([]);
    setPrevention([]);
    setDescription('');
    setShowDetails(false);
  };

  const getResult = async (path, response) => {
    setImage(path);
    setLabel('Detecting...');
    setResult('');
    setTreatments([]);
    setPrevention([]);
    setDescription('');
    const params = {
      uri: path,
      name: response.assets[0].fileName,
      type: response.assets[0].type,
    };
    const res = await getPredication(params);
    if (res?.data?.pred_class) {
      setLabel(res.data.pred_class);
      setResult(res.data.pred_conf);
      setDescription(res.data.description || '');
      setTreatments(res.data.treatments || []);
      setPrevention(res.data.prevention || []);
    } else {
      setLabel('Failed to detect');
    }
  };

  const openLibrary = async () => {
    launchImageLibrary(options, async response => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.error) {
        console.log('ImagePicker Error: ', response.error);
      } else if (response.customButton) {
        console.log('User tapped custom button: ', response.customButton);
      } else {
        const uri = response.assets[0].uri;
        const path = Platform.OS !== 'ios' ? uri : 'file://' + uri;
        getResult(path, response);
      }
    });
  };

  return (
    <View style={[backgroundStyle, styles.outer]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <ImageBackground
        blurRadius={10}
        source={bgImage}
        style={{height: height, width: width}}
      />
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>{'Tomato Disease \nDetection App'}</Text>
        <TouchableOpacity onPress={clearOutput} style={styles.clearStyle}>
          <Image source={cleanImage} style={styles.clearImage} />
        </TouchableOpacity>
        {(image?.length && (
          <Image source={{uri: image}} style={styles.imageStyle} />
        )) ||
          null}
        {(result && label && (
          <View style={styles.mainOuter}>
            <Text style={[styles.space, styles.labelText]}>
              {'Label:\n'}
              <Text style={styles.resultText}>{label}</Text>
            </Text>
            <Text style={[styles.space, styles.labelText]}>
              {'Confidence:\n'}
              <Text style={styles.resultText}>
                {parseFloat(result).toFixed(2) + '%'}
              </Text>
            </Text>
          </View>
        )) ||
          (image && <Text style={styles.emptyText}>{label}</Text>) || (
            <Text style={styles.emptyText}>
              Get a tomato leaf image
            </Text>
          )}

        {/* Treatment Recommendations */}
        {treatments.length > 0 && (
          <View style={styles.recommendationsContainer}>
            <TouchableOpacity
              style={styles.viewDetailsBtn}
              onPress={() => setShowDetails(!showDetails)}>
              <Text style={styles.viewDetailsBtnText}>
                {showDetails ? 'Hide Treatment Details' : 'View Treatment Details'}
              </Text>
            </TouchableOpacity>

            {showDetails && (
              <View style={styles.detailsContainer}>
                {description && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Description:</Text>
                    <Text style={styles.descriptionText}>{description}</Text>
                  </View>
                )}

                {treatments.length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>🩺 Treatment Steps:</Text>
                    {treatments.map((treatment, index) => (
                      <Text key={index} style={styles.listItem}>
                        • {treatment}
                      </Text>
                    ))}
                  </View>
                )}

                {prevention.length > 0 && (
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>🛡️ Prevention Tips:</Text>
                    {prevention.map((tip, index) => (
                      <Text key={index} style={styles.listItem}>
                        • {tip}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <View style={styles.btn}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => manageCamera('Camera')}
          style={styles.btnStyle}>
          <Image source={cameraImage} style={styles.imageIcon} />
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => manageCamera('Photo')}
          style={styles.btnStyle}>
          <Image source={galleryImage} style={styles.imageIcon} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  title: {
    alignSelf: 'center',
    position: 'absolute',
    top: (isIOS && 35) || 10,
    fontSize: 30,
    ...fonts.Bold,
    color: '#FFF',
  },
  clearImage: {height: 40, width: 40, tintColor: '#FFF'},
  mainOuter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    position: 'absolute',
    top: height / 1.6,
    alignSelf: 'center',
  },
  outer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btn: {
    position: 'absolute',
    bottom: 40,
    justifyContent: 'space-between',
    flexDirection: 'row',
  },
  btnStyle: {
    backgroundColor: '#FFF',
    opacity: 0.8,
    marginHorizontal: 30,
    padding: 20,
    borderRadius: 20,
  },
  imageStyle: {
    marginBottom: 50,
    width: width / 1.5,
    height: width / 1.5,
    borderRadius: 20,
    position: 'absolute',
    borderWidth: 0.3,
    borderColor: '#FFF',
    top: height / 4.5,
  },
  clearStyle: {
    position: 'absolute',
    top: 100,
    right: 30,
    tintColor: '#FFF',
    zIndex: 10,
  },
  space: {marginVertical: 10, marginHorizontal: 10},
  labelText: {color: '#FFF', fontSize: 20, ...fonts.Bold},
  resultText: {fontSize: 28, ...fonts.Bold},
  imageIcon: {height: 40, width: 40, tintColor: '#000'},
  emptyText: {
    position: 'absolute',
    top: height / 1.6,
    alignSelf: 'center',
    color: '#FFF',
    fontSize: 20,
    maxWidth: '70%',
    ...fonts.Bold,
  },
  scrollView: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    alignItems: 'center',
    paddingBottom: 100,
  },
  recommendationsContainer: {
    width: width * 0.9,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 15,
    padding: 15,
    marginTop: 20,
    marginBottom: 20,
  },
  viewDetailsBtn: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  viewDetailsBtnText: {
    color: '#FFF',
    fontSize: 16,
    ...fonts.Bold,
  },
  detailsContainer: {
    marginTop: 10,
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    ...fonts.Bold,
    color: '#333',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  listItem: {
    fontSize: 13,
    color: '#444',
    lineHeight: 22,
    marginBottom: 5,
    paddingLeft: 5,
  },
});

export default App;
