import { Ionicons } from "@expo/vector-icons";
import NetInfo from "@react-native-community/netinfo";
import { useRouter } from "expo-router";
import { useContext, useState } from "react";
import {
    ActivityIndicator, Image, Modal, ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity, View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Loading from "../../components/loading/loading";
import {
    alterAppContentColor1_1, API_SERVER, appBackgroundColor1, appContentColor1_1,
    appContentColor1_2,
    appContentColor1_2_opa70, TokenCheckReturnValues
} from '../../constants/constants';
import { saveUserData } from "../../services/SecureStore";
import { AuthContext } from "../_layout";

const LaunchAccountScreen = () => {
    const router = useRouter();
    const [typedKey, setTypedKey] = useState("");
    const [isValidatingKey, setIsValidatingKey] = useState(false);
    const [isValidatedKey, setIsValidatedKey] = useState(false);
    const [isValidationMessage, setIsValidationMessage] = useState("");
    const [isAnonymousBackupModalVisible, setIsAnonymousKeyBackupModalVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [toLoad, setToLoad] = useState(null);

    const { token, updateToken, tokenCheckResult, updateTokenCheckResult } = useContext(AuthContext);



    const requestAnonymousKeyBackedUpValidation = async (key) => {
        if ((key) && key.trim()) {
            console.log(key);
            fetch(API_SERVER + '/api/user/check-anonymous-key-backedup-validation/', {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ "key": key })
            }).then((response) => {
                if (response.status == 200) {
                    console.log("Validated secrete key!!!");
                    return response.json();
                } else if (response.status == 400) {
                    console.log("Non-validated secrete key");
                    return null;
                } else {
                    console.log("Non-validated secrete key");
                    return null;
                }
            }).then((responseObject) => {
                if (responseObject && responseObject.token && responseObject.anonymousKey) {
                    if(saveUserData(responseObject)){
                        console.log("user token for request saved in SecureStore");
                    } else {
                        console.log("Unable To Save the received token in SecureStore");
                    }
                    setIsAnonymousKeyBackupModalVisible(false);
                    updateTokenCheckResult(TokenCheckReturnValues.ValidToken);
                    updateToken(responseObject.token);
                    setIsValidatedKey(true);
                    setIsAnonymousKeyBackupModalVisible(false);
                    setIsValidatingKey(false);
                    setToLoad(null);
                    setIsValidationMessage("");
                    router.navigate("/inside/");
                    
                } else {
                    updateTokenCheckResult(TokenCheckReturnValues.ToCheck);    
                    updateToken("");
                    setIsValidatedKey(false);
                    setIsValidatingKey(false);
                    setToLoad(null);
                    setIsValidationMessage("An Error occurred when checking your secrete key");
                }
            }
            ).catch((error) => {
                console.log(error);
                setIsValidatedKey(false);
                setIsValidatingKey(false);
                setToLoad(null);
                NetInfo.fetch().then((state) => {
                    if (state.isInternetReachable && state.isConnected) {
                        setIsValidationMessage("An Error occurred when checking your secrete key");
                    } else {
                        setIsValidationMessage("Check your Internet connection!");
                    }
                });
            });
        }else{
            setIsValidatedKey(false);
            setIsValidatingKey(false);
            setToLoad(null);
            setIsValidationMessage("");
        }
    }


    const requestUserDeletion = async (token) => {
        fetch(API_SERVER + '/api/user/delete/', {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Token " + token
            }
        }).then((response) => {
            if (response.status == 200) {
                console.log("User successfully deleted from database!");
                updateToken("");
                updateTokenCheckResult(TokenCheckReturnValues.ToCheck);
            } else {
                console.log("Unsuccessful User Deletion");
            }
        }).catch((error) => {
            console.log(error);
            console.log("Unsuccessful User Deletion");
        });
    }


    const requestNewAnonymousAccount = async () => {
        fetch(API_SERVER + '/api/user/create-new-anonymous-account/', {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            }
        })
            .then((response) => {
                if (response.status == 201) {
                    console.log("New Anonymous User Created In Back-end!");
                    return response.json();
                } else if (response.status == 400) {
                    console.log("Error creating a new anonymous user");
                    return null;
                } else {
                    console.log("Unexpected return status and Error creating new anonymous user");
                    return null;
                }
            })
            .then((objectResponse) => {
                if (objectResponse) {
                    if (objectResponse && objectResponse.token && objectResponse.anonymousKey) {
                        if (saveUserData(objectResponse)) {
                            updateToken(objectResponse.token);
                            updateTokenCheckResult(TokenCheckReturnValues.ValidToken);
                            router.navigate("/inside/");
                        } else {
                            console.log("deletion");
                            requestUserDeletion(objectResponse.token);
                        }
                    }

                    console.log(objectResponse);
                } else {
                    updateToken("");
                    updateTokenCheckResult(TokenCheckReturnValues.ToCheck);
                }
            })
            .catch((error) => {
                console.log(error);
                updateToken("");
                updateTokenCheckResult(TokenCheckReturnValues.ToCheck);
            })
            .finally(() => {
                setIsLoading(false);
                setToLoad(null);
            });
    }

    return (
        <ScrollView style={{ flex: 1, backgroundColor: appBackgroundColor1 }}>
            <SafeAreaView style={{ flexDirection: "column", flex: 1, backgroundColor: appBackgroundColor1 }}>

                <View style={{ flexDirection: "row", justifyContent: "flex-start", alignItems: "center", marginTop: 10 }}>
                    <TouchableOpacity style={{ padding: 5, marginHorizontal: 10 }}
                        onPress={() => router.navigate("/auth/WhyLivePenScreen")}
                    >
                        <Ionicons name="arrow-back" color={appContentColor1_1} size={25} />
                    </TouchableOpacity>
                    <Text style={{ fontSize: 18, fontWeight: "bold", fontStyle: "italic", color: appContentColor1_2, marginHorizontal: 10 }}>
                        Account Launch
                    </Text>
                    <Ionicons name="rocket" size={30} color={appContentColor1_2} />
                </View>



                <View style={{ flexDirection: "column", justifyContent: "center", alignItems: "center", margin: 10 }}>
                    <Image source={require("../../assets/images/welcome.png")}
                        style={{ height: 150, width: 100 }} resizeMode="contain" />

                    <Text style={{ fontSize: 18, color: appContentColor1_1, textAlign: "center" }}>
                        Are you a new user of LivePen?
                    </Text>
                </View>

                <View style={{ flexDirection: "column", justifyContent: "center", alignItems: "center", margin: 10, paddingHorizontal: 10 }}>
                    <TouchableOpacity style={{
                        flexDirection: "row",
                        backgroundColor: appContentColor1_1, borderRadius: 10,
                        justifyContent: "center", alignItems: "center",
                        padding: 7, marginBottom: 10
                    }}
                        onPress={() => {
                            setIsLoading(true);
                            setToLoad(<Loading callback={() => { requestNewAnonymousAccount(); }} infos={"Creating new user account...."}/>);
                        }}
                    >
                        <Text style={{ fontSize: 15, color: alterAppContentColor1_1 }}>
                            Yes, I'm!
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={{
                        flexDirection: "row",
                        justifyContent: "center", alignItems: "center",
                        padding: 7
                    }}
                        onPress={() => {
                            setIsAnonymousKeyBackupModalVisible(true);
                        }}
                    >
                        <Text style={{ fontSize: 13, color: appContentColor1_2, textDecorationLine: "underline" }}>
                            No, I already have an account!
                        </Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>

            {(isLoading || isValidatingKey) && toLoad}

            {isAnonymousBackupModalVisible &&
                <View style={{ position: "absolute", flex: 1, elevation: 1000, zIndex: 1000, backgroundColor: appBackgroundColor1 }}>
                    <Modal visible={isAnonymousBackupModalVisible}
                        onRequestClose={() => {
                            console.log("closing Backup");
                            setIsAnonymousKeyBackupModalVisible(false);
                            setIsValidatingKey(false);
                        }}
                        style={{backgroundColor: appBackgroundColor1, flex: 1}}
                    >
                        <View style={{flex: 1, justifyContent: "center", alignItems: "center"}}>
                            <View style={{flexDirection: 'column', justifyContent: "space-around", alignItems: "center"
                            , backgroundColor: appContentColor1_2_opa70, width: '94%', borderRadius: 10
                            , paddingHorizontal: 10, paddingVertical: 10,
                            borderWidth: 1 }}>
                                <View style={{ flexDirection: "row", width: "100%", justifyContent: "space-between", alignItems: "center", marginVertical: 5 }}>
                                    <View style={{ flexDirection: "row", justifyContent: "flex-start", alignItems: "center", marginLeft: 5, padding:5 }}>
                                        <Ionicons name="key" color={appBackgroundColor1} size={35} />
                                        <Text style={{ color: appBackgroundColor1, fontSize: 15, textTransform: "uppercase", padding: 5 }}>
                                            Your secrete key
                                        </Text>
                                    </View>
                                    <TouchableOpacity onPress={() => setIsAnonymousKeyBackupModalVisible(false)}
                                        style={{ padding: 5 }}>
                                        <Ionicons name="close-outline" color="red" size={40} />
                                    </TouchableOpacity>
                                </View>

                                <Text style={{ fontSize: 18, color: appBackgroundColor1, textAlign: "flex-left", padding: 10 }}>
                                    During your signup on LivePen, a secrete
                                    key was created for you and sent to
                                    you by email in order to keep it safe. Copy it and paste
                                    it over there.
                                </Text>
                                <TextInput placeholder={"Enter it here!"} value={typedKey}
                                    onChangeText={(newText) => {
                                        setTypedKey(newText);
                                        setIsValidationMessage("");
                                    }}
                                    style={{
                                        backgroundColor: "white", borderRadius: 10, borderColor: "blue"
                                        , borderWidth: 1, padding: 5, width: "100%", height: 50, marginHorizontal: 10
                                        , marginVertical: 10
                                    }}
                                />
                                {!isValidatingKey ?
                                    <TouchableOpacity style={{
                                        backgroundColor: appBackgroundColor1
                                        , borderRadius: 10, borderColor: "gray", borderWidth: 1
                                        , padding: 10, alignSelf: "center"
                                    }} onPress={() => {
                                        console.log("Verifying key ...");
                                        if (typedKey && typedKey.trim()) {
                                            setIsValidatingKey(true);
                                            setIsValidatedKey(false);
                                            setIsValidationMessage("");
                                            setToLoad(<Loading callback={() => {
                                                requestAnonymousKeyBackedUpValidation(typedKey.trim());
                                            }} infos={"Verifying your key ..."}/>);
                                        }else{
                                            setIsValidationMessage("You have to copy and paste your saved key!");
                                        }
                                    }}>
                                        <Text style={{ fontSize: 16, color: appContentColor1_1, textAlign: "center", paddingHorizontal: 5, paddingVertical: 2 }}>
                                            Validate
                                        </Text>
                                    </TouchableOpacity>
                                    : <ActivityIndicator style={{ alignSelf: "center", marginVertical: 20 }} color={appBackgroundColor1}/>
                                }
                                {isValidationMessage &&
                                    <Text style={{ fontSize: 15, color: "red", textAlign: "center", padding: 10 }}>
                                        {isValidationMessage}
                                    </Text>
                                }
                            </View>
                        </View>
                    </Modal>
                </View>
            }
        </ScrollView>
    );
}

export default LaunchAccountScreen;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    backgroundColor: appContentColor1_2_opa70,
    width: '94%',
    borderRadius: 10,
    marginHorizontal: '3%',
    marginTop: 30,
    marginBottom: 100,
    paddingHorizontal: '2%',
    paddingTop: 10,
    alignItems: 'center',
    borderWidth: 1
  },
  header: {
    //fontWeight: "bold",
    fontSize: 22,
    alignSelf: 'flex-start',
    marginLeft: 10,
    marginVertical: 10,
  },
  header2: {
    //fontWeight: "bold",
    fontSize: 21,
  },
  texte: {
    fontSize: 18
  },
  section: {
    marginTop: 20,
    width: '100%'
  },
  section2: {
    marginTop: 30,
    width: '100%'
  },
  sectionHeader:{
    fontSize: 20
  },
  sectionValue:{
    fontSize: 18
  },
  sectionField: {
    width: '100%',
    height: 40,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: 'black',
    fontSize: 18,
    color: 'black',
    paddingHorizontal: 10
  },
  sectionFieldChoice: {
    width: '100%',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: 'black',
    fontSize: 18,
    color: 'black',
    paddingHorizontal: 10,
    marginTop: 10
  },
  sectionMultipleChoiceField: {
    width: '80%',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: 'black',
    fontSize: 18,
    color: 'black',
    paddingHorizontal: 10,
    marginVertical: 10
  },
  sectionSharedField: {
    width: '45%',
    height: 40,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: 'black',
    
    fontSize: 18,
    color: 'black',
    paddingHorizontal: 10
  },
  sectionShared: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center'
  },
  box:{
    flexDirection:"row",
    alignItems: "center", 
    marginHorizontal: 10,
    marginVertical: 2
  },
  listBox:{
    marginTop: 30,
    flexDirection: 'row',
    flexWrap: "wrap",
    justifyContent: 'center'
  }, 
  textBox:{
    marginLeft: 2,  
    fontSize: 18
  }, 
  btn:{
    width: '30%',
    height: 40,
    borderRadius: 10,
    borderColor: 'black',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'black',
    marginTop: 40,
    marginBottom: 20
  },
   btnText:{
    
    fontSize: 18,
    color: 'black'
  },
  error: {
    
    fontSize: 14,
    color: 'red'
  },
  sectionFieldChoiceTree: {
    width: '100%',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: 'black',
    fontSize: 18,
    color: 'black',
    paddingHorizontal: 10,
    marginTop: 5,
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }

});
