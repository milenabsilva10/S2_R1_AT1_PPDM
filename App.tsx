import Home from "./src/screens/Home";
import { StatusBar } from "react-native";

// Ele é que descobre quais as areas segura do dispositivo
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function App() {
  return (
    < SafeAreaProvider>
    <StatusBar barStyle="dark-content"/>
    <Home/>
    </SafeAreaProvider>
  
  );
}


