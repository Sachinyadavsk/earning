import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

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
                color="#ffffff"
                style={styles.loader}
            />

            <Text style={styles.footer}>Version 1.0.0</Text>
        </View>
    )
}

export default SplashScreen

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#317871",
        alignItems: "center",
        justifyContent: "center",
    },
    logo: {
        width: 90,
        height: 90,
        borderRadius: 25,
        backgroundColor: "#ffffff",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 20,
    },
    logoText: {
        fontSize: 48,
        fontWeight: "bold",
        color: "#317871",
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#ffffff",
    },
    subtitle: {
        fontSize: 15,
        color: "#dbeafe",
        marginTop: 8,
    },
    loader: {
        marginTop: 35,
    },
    footer: {
        position: "absolute",
        bottom: 35,
        color: "#dbeafe",
        fontSize: 12,
    },
});