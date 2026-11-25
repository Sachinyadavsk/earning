import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { Platform } from 'react-native'

const Card = ({
    children,
    style,
    padding = 16,
    redius = 18,
    shadow = true,
    backgroundColor = "#FFFFFF",
    onLayout,
}) => {
    return (
        <View onLayout={onLayout}
            style={[
                styles.card,
                {
                    padding,
                    borderRadius: redius,
                    backgroundColor,
                },
                shadow && styles.shadow,
                style
            ]}
        >
            {children}
        </View>
    )
}

export default Card;

const styles = StyleSheet.create({
    card: {
        borderWidth: 1,
        borderColor: '#EDF0F5',
        marginBottom: 12,
    },
    shadow: Platform.select({
        android: {
            elevation: 3,
        },
        ios: {
            shadowColor: "#000",
            shadowOffset: {
                width: 0,
                height: 3,
            },
            shadowOpacity: 0.66,
            shadowRadius: 8
        }
    })
})