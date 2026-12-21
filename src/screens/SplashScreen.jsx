import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Colors from '../theme/Color';

const SplashScreen = () => {
    return (
        <View style={styles.container}>
            <View style={styles.logo}>
                <Text style={styles.logoText}>R</Text>
            </View>

            <Text style={styles.title}>Reapbucks Application</Text>
            <Text style={styles.subtitle}>
                Welcome to our application
            </Text>

            <ActivityIndicator
                size="small"
                color={Colors.white}
                style={styles.loader}
            />

            <Text style={styles.footer}>Version 5.3.0</Text>
        </View>
    )
}

export default SplashScreen

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.themeColor,
        alignItems: "center",
        justifyContent: "center",
    },
    logo: {
        width: 90,
        height: 90,
        borderRadius: 25,
        backgroundColor: Colors.white,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 20,
    },
    logoText: {
        fontSize: 48,
        fontWeight: "bold",
        color: Colors.themeColor,
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: Colors.white,
    },
    subtitle: {
        fontSize: 15,
        color: Colors.white,
        marginTop: 8,
    },
    loader: {
        marginTop: 35,
    },
    footer: {
        position: "absolute",
        bottom: 35,
        color: Colors.white,
        fontSize: 12,
    },
});