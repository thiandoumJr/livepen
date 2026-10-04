import { useRouter } from 'expo-router';
import { Text, View } from "react-native";
import { appBackgroundColor1 } from '../../constants/constants';

const ServiceProblemScreen = () => {
    const router = useRouter();

    return (
        <View style={{ flex: 1, backgroundColor: appBackgroundColor1 }}>

            <Text style={{ fontSize: 25, textAlign: "center", alignSelf: "center" }}>
                Service unavailable !!!
            </Text>
        </View>
    );
}


export default ServiceProblemScreen;