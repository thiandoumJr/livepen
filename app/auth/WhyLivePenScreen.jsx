import { useRouter } from 'expo-router';
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { alterAppContentColor1_2, appBackgroundColor1, appContentColor1_1, appContentColor1_2 } from '../../constants/constants';

const WhyLivePenScreen = () => {
    const router = useRouter();

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: appBackgroundColor1 }}>
        <View style={{ flex: 1, flexDirection: "column", backgroundColor: appBackgroundColor1,
            justifyContent: "center", alignItems: "center"
         }}>

            <Text style={{ color: appContentColor1_1, fontSize: 25, textAlign: "center", alignSelf: "center", padding: 10 }}>
                Telling you why LivePen?
            </Text>

            <TouchableOpacity style={{ flexDirection: "row", justifyContent: "center", alignItems: "center",
                backgroundColor: appContentColor1_2, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 5, marginVertical: 10 }}
                onPress={() => router.push('/auth/LaunchAccountScreen')}
            >
                <Text style={{ color: alterAppContentColor1_2, fontSize: 17, paddingHorizontal: 7, paddingVertical: 5 }}> Start! </Text>
            </TouchableOpacity>
        </View>
        </SafeAreaView>
    );
}


export default WhyLivePenScreen;