import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import Ionicons from '@react-native-vector-icons/ionicons'
import { useNavigation } from '@react-navigation/native'

const BackHeader = ({ title, subtitle, onBack }) => {
    const navigation = useNavigation();

    const handleBack = () => {
        if (onBack) {
            onBack();
        } else if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.navigate('Home');
        }
    };

    return (
        <View style={styles.header}>
            <TouchableOpacity
                style={styles.backButton}
                onPress={handleBack}
                activeOpacity={0.7}
            >
                <Ionicons name="arrow-back" size={22} color="#8a5be2" />
            </TouchableOpacity>
            <View style={styles.headerText}>
                <Text style={styles.title}>{title}</Text>
                {subtitle ? (
                    <Text>{subtitle}</Text>
                ) : null}

            </View>
        </View>
    )
}

export default BackHeader;

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: "#FFFFFF",
        marginBottom: 5
    },
    backButton: {
        width: 42,
        height: 42,
        borderRadius: 13,
        backgroundColor: '#F0EDFF',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    headerText: {
        flex: 1
    },
    title: {
        color: '#302D49',
        fontSize: 17,
        fontWeight: '900',
    },
    subtitle: {
        color: '#9290A5',
        fontSize: 10,
        marginTop: 4
    },
})