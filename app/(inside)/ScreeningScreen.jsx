import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from 'expo-camera';
import Constants from 'expo-constants';
import { fetch } from 'expo/fetch';
import { File, Directory, Paths, FileMode } from 'expo-file-system';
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

  const [screeningSession, setScreeningSession] = useState(Date.now());
  const [dimCamera, setDimCamera] = useState({flex: 1});
  const cameraRef = useRef();
  const countShotsRef = useRef(0);
  const [startCamera, setStartCamera] = useState(false);
  const [permissionCamera, requestPermissionCamera] = useCameraPermissions();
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

            countShotsRef.current =  countShotsRef.current + 1;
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
        submitAlbum(photo, countShotsRef.current, screeningSession, Date.now());
      } else { // (Platform.OS == 'ios') OR any other platform
        submitAlbum(photo, countShotsRef.current, screeningSession, Date.now());
      }

    }
  }


  const submitAlbum = async (album, indexShot, sessionTime, dateShot) => {
    try {

      console.log("album:" + album);
      const file = new File(album.uri);
      console.log("file: " + file.info())
      console.log(file.extension);
      console.log(file.size);
      console.log(file.name);
      console.log(file.uri);
      const formData = new FormData();
      formData.append('photo', file);
      formData.append('index_shot', indexShot);
      formData.append('session_timestamp', sessionTime);
      formData.append('date_shot', dateShot);
      console.log(Date.now());

      console.log(formData);
      //using expo/fetch fetch method that sets automatically the Content-Type header
      const response = await fetch(API_SERVER + '/api/shots/add/', {
        method: 'POST',
        headers: {
          'Authorization': 'Token ' + token,
        },
        body: formData,
      });

      if (response.status == 201) {
        console.log("Successfully uploaded the shot of Session: " + sessionTime + ", Index: " + indexShot);
      } else {
        console.log("Error uploading the shot of Session: " + sessionTime + ", Index: " + indexShot);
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