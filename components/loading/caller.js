import { useEffect } from 'react';
import { View } from 'react-native';

const Caller = ({ callback }) => {
  useEffect(() => {
    callback();
  }, []);

  return (
    <View style={{
      position: "absolute",
      opacity: 1,
    }}>
    </View>
  );
}

export default Caller;