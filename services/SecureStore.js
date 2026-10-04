import * as SecureStore from "expo-secure-store";


export const saveUserData = async (userData) => {
  try {
    await SecureStore.setItemAsync("userData", JSON.stringify(userData));
    return true;
  } catch (e) {
    console.log("Problem saving user Data in local");
    console.log(e);
    return false;
  }
};

export const readSavedUserData = async () => {
  try {
    let userData = await SecureStore.getItemAsync("userData");
    if (userData) {
      userData = JSON.parse(userData);
    }

    return userData;
  } catch (e) {
    console.log("Problem reading saved local user Data");
    console.log(e);
    return null;
  }
};