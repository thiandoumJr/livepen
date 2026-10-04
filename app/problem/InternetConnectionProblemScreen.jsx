import { useRouter } from 'expo-router';
import { Text, View } from "react-native";
import { appBackgroundColor1 } from '../../constants/constants';

const InternetConnectionProblemScreen = () => {
    const router = useRouter();

    return (
        <View style={{ flex: 1, backgroundColor: appBackgroundColor1 }}>

            <Text style={{ fontSize: 25, textAlign: "center", alignSelf: "center" }}>
                Internet Connection unavailable !!!
            </Text>
        </View>
    );
}


export default InternetConnectionProblemScreen;