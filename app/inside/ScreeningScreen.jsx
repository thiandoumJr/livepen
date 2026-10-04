import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from 'expo-camera';
import Constants from 'expo-constants';
import * as MediaLibrary from 'expo-media-library/legacy';
import { useRouter } from "expo-router";
import { useContext, useEffect, useRef, useState } from 'react';
import { Alert, Dimensions, Platform, StyleSheet, TouchableOpacity, View } from "react-native";
import { API_SERVER, scrCamera } from "../../constants/constants";
import { generateCode } from "../../scripts/customAlgos";
import { AuthContext } from "../_layout";

const ScreeningScreen = () => {
  const { screen, setScreen, userData, setUserData, token, setToken } = useContext(AuthContext);

  const router = useRouter();

  const [isTorchActive, setIsTorchActive] = useState(false);
  const timeIntervalForShots = 2 * 1000; // in milliseconds

  const [screeningSession, setScreeningSession] = useState((new Date()).toISOString() + '_' + token);
  const [countShots, setCountShots] = useState(0);
  const [dimCamera, setDimCamera] = useState({flex: 1});
  const cameraRef = useRef();
  const [startCamera, setStartCamera] = useState(false);
  const [permissionCamera, requestPermissionCamera] = useCameraPermissions();
  const [permissionResponseMediaLibrary2, requestPermissionMediaLibrary2] = MediaLibrary.usePermissions(true, ['photo']);
  const [flashMode, setFlashMode] = useState("off");
  const [cameraType, setCameraType] = useState("back");

  useEffect(() => {


      if (!startCamera) {
        __startCamera();
      } else {
        config();
        launchLiveAnalysis();
      }
 

    //called when the component dismounts
    return () => {
      setScreen(""); //allow to show again the tab bar from index navigation
    };
  }, [startCamera]);

  const definingDimCamera = async () => {
    
    //console.log(sizes);
    let width = Dimensions.get("window").width;
    let height = Dimensions.get("window").height;

    //console.log(width);
    let A4_PAPER_HEIGHT_mm = 297;
    let A4_PAPER_WIDTH_mm = 210;


    if (width < height) {
      setDimCamera({height: parseInt((A4_PAPER_HEIGHT_mm * width)/A4_PAPER_WIDTH_mm), width: width});
    } else {
      setDimCamera({height: height, width: parseInt((A4_PAPER_WIDTH_mm * height) / A4_PAPER_HEIGHT_mm)});
    }

    /*console.log(width);
    console.log(height);
    console.log({height: parseInt((A4_PAPER_HEIGHT_mm * width)/A4_PAPER_WIDTH_mm), width: width});
    console.log({height: height, width: parseInt((A4_PAPER_WIDTH_mm * height) / A4_PAPER_HEIGHT_mm)});
    */

    /*let sizes = await cameraRef.current.getAvailablePictureSizesAsync("4:3");
    let closest = null;
    //console.log(parseInt(sizes[0].toLowerCase().split("x")[0]));
    if((sizes.length > 0) && (sizes[0].toLowerCase().indexOf("x") > 0)){
      closest = {height: parseInt(sizes[0].toLowerCase().split("x")[0]), width: parseInt(sizes[0].toLowerCase().split("x")[1])};
      for (let i=1; i<sizes.length; i++){
        let size = sizes[i];
        if(Math.abs(width - closest.width) > Math.abs(width - parseInt(size.toLowerCase().split("x")[1]))) {
          closest = {height: parseInt(size.toLowerCase().split("x")[0]), width: parseInt(size.toLowerCase().split("x")[1])};
        }
      }
    }
    if(closest && closest.height && closest.width){
      setDimCamera({height: parseInt((closest.height * width)/closest.width), width: width});
      //console.log({height: parseInt((closest.height * width)/closest.width), width: width});
      //console.log({height: closest.height, width: closest.width});
      //console.log({height: parseInt((A4_PAPER_HEIGHT_mm * width)/A4_PAPER_WIDTH_mm), width: width});
    }*/
  }


  const launchLiveAnalysis = () => {

    const intervalId = setInterval(__takePicture, timeIntervalForShots);

    return () => clearInterval(intervalId);
  }


  const __startCamera = async () => {
    const { status } = await requestPermissionCamera();

    if (status === "granted") {
      // start the camera
      setStartCamera(true);
    } else {
      Alert.alert("Accés camera refusé");
    }
  };

  const config = () => {
    setScreen(scrCamera);
    definingDimCamera();
  }

  const __takePicture = async () => {
    if (startCamera) {
        cameraRef.current?.takePictureAsync({
          //pictureRef: true,
          shutterSound: false, 

        })
        .then((photo) => {
          console.log(photo);
          if (photo) {
            setCountShots((i) => { return i + 1; });
            // sending to the server
            // save asset locally first then send then delete
            // OR Search for another direct sending method

            sendFromLocalCopyToRemove(photo);
          }
        }).catch((error) => {
          console.log(error);
        });
    } else {
      console.log("Camera not started");
    }
  };

  const sendFromLocalCopyToRemove = async (photo) => {
    if (photo) {
      if (Platform.OS == 'android') {
        
        console.log("Requesting Media !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
        const { status } = await MediaLibrary.requestPermissionsAsync(true, ['photo']);
        if (status === 'none') {
          Alert.alert("Media access not granted. We need that permission.");
          return;
        }
        /*if (permissionResponseMediaLibrary2?.status === 'none') {
          console.log("Didn't get access the 1st time !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
          console.log("Retrying.....");
          const { status } = await requestPermissionMediaLibrary2(true, ['photo']);
          console.log(status);
          console.log(permissionResponseMediaLibrary2?.status);
          if (status === 'none' || permissionResponseMediaLibrary2?.status === 'none') {
            Alert.alert("Media access not granted. We need that permission.");
            return;
          }
        }*/

        console.log("granted Media !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
        // deprecated method, to review
        MediaLibrary.createAssetAsync(photo.uri)
          .then((album) => {
            submitAlbum(album, countShots, screeningSession, new Date(), true); // deletion true
          }).catch((error) => console.log(error));
      } else { // (Platform.OS == 'ios') OR any other platform
        submitAlbum(photo, countShots, screeningSession, new Date(), false); // deletion false
      }

    }
  }


  const submitAlbum = async (album, indexShot, sessionID, dateShot, isAlbumToDelete) => {
    try {
      const formData = new FormData();
      formData.append('photo', {
        uri: album.uri,
        type: 'image/jpeg',
        name: generateCode(10) + '-' + dateShot.getTime() + '.jpg'
      });
      formData.append('index_shot', indexShot);
      formData.append('session_id', sessionID);
      formData.append('date_shot', dateShot.getTime());

      const response = await fetch(API_SERVER + '/api/shots/add/', {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': 'Token ' + token,
        },
        body: formData,
      });

      if (response.status == 201) {
        console.log("Successfully uploaded the shot of Session: " + sessionID + ", Index: " + indexShot);
      } else {
        console.log("Error uploading the shot of Session: " + sessionID + ", Index: " + indexShot);
      }

      if (isAlbumToDelete) {
        // Deprecated Method to renew
        MediaLibrary.deleteAssetsAsync(album)
          .then((isDeleted) => {
            if (isDeleted) {
              console.log("shot local copy cleaned!");
            } else {
              console.log("Problem cleaning shot local copy");
            }
          }).catch((error) => console.log(error));
      }
    } catch (error) {
      console.log(error);
    }
  };

  if (!startCamera) {
    return;
  }

  return (
    <View style={{flex: 1
    , width: Dimensions.get("window").width 
    , height: Dimensions.get("window").height 
    , justifyContent: "center"
    , alignItems: "center"
    , backgroundColor: "black"}}>
      <CameraView 
          facing={"back"} 
          enableTorch={isTorchActive} 
          ref={cameraRef}
          style={{ ...dimCamera, backgroundColor: "black" }} 
          ratio="4:3"
          />

      <TouchableOpacity style={{
        height: 60, width: 60, borderRadius: 100, backgroundColor: "rgba(255, 255, 255, 0.7)"
        , position: "absolute", top: Constants.statusBarHeight + 10, right: 10, padding: 10
        , justifyContent: "center", alignItems: "center"
      }} onPress={() => router.back()}>
        <Ionicons name="close-outline" size={35} />
      </TouchableOpacity>
      <TouchableOpacity style={{
        height: 60, width: 60, borderRadius: 100, backgroundColor: "rgba(255, 255, 255, 0.7)"
        , position: "absolute", bottom: 30, right: 10, padding: 10
        , justifyContent: "center", alignItems: "center"
      }} onPress={() => setIsTorchActive(!isTorchActive)}>
        <Ionicons name="flashlight-outline" size={35} />
      </TouchableOpacity>
    </View>
  );
}


const styles = StyleSheet.create({
});

export default ScreeningScreen;