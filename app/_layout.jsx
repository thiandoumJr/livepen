import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "expo-router/react-navigation";
import { createContext, useEffect, useState } from "react";
import "react-native-reanimated";

import { Stack, useRouter } from "expo-router";
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from "expo-status-bar";
import { API_SERVER, TokenCheckReturnValues } from "../constants/constants";
import { useColorScheme } from "../hooks/use-color-scheme";

import NetInfo from "@react-native-community/netinfo";
import { readSavedUserData } from "../services/SecureStore";


// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export const AuthContext = createContext({});

export default function RootLayout() {
  const colorScheme = useColorScheme();

  const router = useRouter();

  const [isWhereToGoDetermined, setIsWhereToGoDetermined] = useState(false);

  const [isServerAvailable, setIsServerAvailable] = useState(true);
  const updateIsServerAvailable = (newState) => {
    setIsServerAvailable(newState);
  };

  const [isInternetConnectionAvailable, setIsInternetConnectionAvailable] = useState(true);
  const updateIsInternetConnectionAvailable = (newState) => {
    setIsInternetConnectionAvailable(newState);
  };

  const [isAnonymousKeyBackupModalVisible, setIsAnonymousKeyBackupModalVisible] = useState(false);
  const updateIsAnonymousKeyBackupModalVisible = (newState) => {
    setIsAnonymousKeyBackupModalVisible(newState);
  };
  
  const [tokenCheckResult, setTokenCheckResult] = useState(TokenCheckReturnValues.ToCheck);
  const updateTokenCheckResult = (newState) => {
    console.log("updating TokenCheckResult .................");
    setTokenCheckResult(newState);
  };

  console.log("Re-rendering .................");
  console.log(tokenCheckResult);

  const [token, setToken] = useState(null);
  const updateToken = (newState) => {
    setToken(newState);
  };

  const [userData, setUserData] = useState(null);
  const updateUserData = (newState) => {
    setUserData(newState);
  };

  const [screen, setScreen] = useState("");
  const updateScreen = (newState) => {
    setScreen(newState);
  };


  const checkAPIToken = async (token) => {
    fetch(API_SERVER + "/api/user/check_token/", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Token " + token,
      },
    })
      .then((response) => {
        if (response.status == 200) {
          setToken(token);
          setTokenCheckResult(TokenCheckReturnValues.ValidToken);
          setIsWhereToGoDetermined(true);
          console.log("Valid Token Check!!!");
          router.navigate("/");
        } else if (response.status == 400) {
          setToken("");
          setTokenCheckResult(TokenCheckReturnValues.InvalidToken);
          setIsWhereToGoDetermined(true);
          console.log("Invalid Token Check!!!");
          router.navigate("/(auth)/WhyLivePenScreen");
        } else {
          setToken("");
          setTokenCheckResult(TokenCheckReturnValues.InvalidToken);
          setIsWhereToGoDetermined(true);
          console.log("Unclear Token Validation Result");
          router.navigate("/(auth)/WhyLivePenScreen");
        }
      })
      .catch((error) => {
        console.log(error);
        setToken("");
        setTokenCheckResult(TokenCheckReturnValues.UnableToCheck);
        setIsWhereToGoDetermined(true);
        NetInfo.fetch().then((state) => {
          if (state.isInternetReachable && state.isConnected) {
            setIsServerAvailable(false);
            router.navigate("/(problem)/ServiceProblemScreen");
          } else {
            setIsInternetConnectionAvailable(false);
            router.navigate("/(problem)/InternetConnectionProblemScreen");       
          }
        }).catch((e) => {
          router.navigate("/(problem)/ServiceProblemScreen");
        });
        
      });
  };

  const checkUserToken = () => {
    readSavedUserData()
      .then((userData) => {
        console.log(userData);
        if (userData && userData.token && userData.token.trim()) {
          checkAPIToken(userData.token);
        } else {
          setTokenCheckResult(TokenCheckReturnValues.UndefinedToken);
          setToken("");
          setIsWhereToGoDetermined(true);
          console.log("Undefined Token!!!");
          router.navigate("/(auth)/WhyLivePenScreen");
        }
      })
      .catch((error) => {
        console.log(error);
        setIsWhereToGoDetermined(true);
        router.navigate("/(auth)/WhyLivePenScreen");
      });
  };

  useEffect(() => {   
      checkUserToken();
  }, []);

  useEffect(() => {
    if (isWhereToGoDetermined) {
      SplashScreen.hide();
    }
  }, [isWhereToGoDetermined]);

  if (!isWhereToGoDetermined) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <AuthContext.Provider
        value={{
          tokenCheckResult,
          setTokenCheckResult, updateTokenCheckResult,
          token,
          setToken, updateToken,
          userData, setUserData, updateUserData,
          isServerAvailable,
          setIsServerAvailable, updateIsServerAvailable,
          isInternetConnectionAvailable,
          setIsInternetConnectionAvailable, updateIsInternetConnectionAvailable,
          isAnonymousKeyBackupModalVisible, 
          setIsAnonymousKeyBackupModalVisible, updateIsAnonymousKeyBackupModalVisible,
          screen,
          setScreen, updateScreen
        }}
      >
          <Stack screenOptions={{ headerShown: false }} >
            <Stack.Screen />
          </Stack>
      </AuthContext.Provider>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
