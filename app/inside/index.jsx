import { appBackgroundColor1, appContentColor1_1, appContentColor1_2 } from "@/constants/constants";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image, Text, TouchableOpacity, View } from "react-native";

const Home = () => {

  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: appBackgroundColor1, flexDirection: "column" }}>
      <Text style={{
        color: appContentColor1_1, fontSize: 30, fontStyle: "italic", fontWeight: "bold"
        , paddingHorizontal: 10, paddingTop: 20, alignSelf: "flex-start", paddingBottom: 5,
      }}> Welcome at LivePen </Text>
      <Text style={{
        color: appContentColor1_1, fontSize: 11, paddingHorizontal: 10
        , alignSelf: "flex-start", paddingBottom: 20, textTransform: "uppercase"
      }}>
        Free your mind by writing with Pen on Paper{"\n"}
        Then scan it,{"\n"}
        Better than keyboard!
      </Text>

      <TouchableOpacity style={{ flexDirection: "column", alignItems: "center", justifyContent: "center", marginTop: 50 }}
        onPress={() => router.push("/inside/ScreeningScreen")}>
        <Image source={require("../../assets/images/start-scanning.png")} resizeMode="cover" style={{ height: 200, width: 300, borderRadius: 40 }} />
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
          
          <Ionicons name="camera" color={appContentColor1_2} size={40} />
          
          <Text style={{
            color: appContentColor1_2, fontSize: 16, paddingVertical: 10, paddingHorizontal: 10
            , textDecorationLine: "underline"
          }}> Click here {"\n"} to Start Scanning {"\n"} Your HandWritten Text </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

export default Home;