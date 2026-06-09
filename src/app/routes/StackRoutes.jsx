// Monta o container que registra todas as rotas realizadas no componente no StackRoutes
import { NavigationContainer } from "@react-navigation/native";
import StackRoutes from "./StackRoutes";

export default function Routes() {
    return (
        <NavigationContainer>
            <StackRoutes />
        </NavigationContainer>
    )
}// Arquivo que iremos montar as nossas rotas e configurar nossas telas
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Home from "../screens/morador/Home";

const Stack = createNativeStackNavigator();

export default function StackRoutes() {
    return(
        <Stack.Navigator initialRouteName="login">
            <Stack.Screen  name="home" component={Home}/>
        </Stack.Navigator>
    )
}