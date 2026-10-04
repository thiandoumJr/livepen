import { useEffect } from 'react';
import { ActivityIndicator, Modal, Text, View } from 'react-native';

const Loading = ({ callback, infos }) => {
  useEffect(() => {
    callback();
  }, []);

  return (
    <View style={{ position: "absolute", flex: 1, elevation: 2000, zIndex: 2000, backgroundColor: "rgba(255,255,255,0.3)" }}>
      <Modal
        visible={true}
        onRequestClose={() => { }}
        animationType="slide"
        transparent={true}
      >
        <View style={{
          flex: 1,
          backgroundColor: "rgba(255,255,255,0.3)",
          justifyContent: "center",
          alignItems: "center"
        }}>
          <ActivityIndicator size="large" color="black" />
          {infos &&
            <Text style={{ color: "white", fontSize: 20, fontFamily: "OpenSansRegular", textAlign: "center", paddingHorizontal: 20, backgroundColor: "black", borderRadius: 10, marginTop: 10 }}>{infos}</Text>
          }
        </View>
      </Modal>
    </View>
  );
}

export default Loading;