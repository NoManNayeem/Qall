import React, { useEffect, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { Text, Avatar, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { gradients } from '../theme/theme';
import { formatDuration } from '../utils/callUtils';

interface InCallScreenProps {
    route: any;
    navigation: any;
}

export const InCallScreen: React.FC<InCallScreenProps> = ({ route, navigation }) => {
    const { phoneNumber, contactName, contactImage } = route.params || {};
    const theme = useTheme();
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setDuration((prev) => prev + 1);
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const handleEndCall = () => {
        navigation.goBack();
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={gradients.dark}
                style={styles.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <View style={styles.content}>
                    <View style={styles.infoContainer}>
                        <Avatar.Icon
                            size={120}
                            icon="account"
                            style={{ backgroundColor: theme.colors.primaryContainer, marginBottom: 24 }}
                            color={theme.colors.primary}
                        />
                        <Text variant="headlineMedium" style={styles.name}>
                            {contactName || phoneNumber || 'Unknown'}
                        </Text>
                        <Text variant="titleMedium" style={styles.number}>
                            {phoneNumber}
                        </Text>
                        <Text variant="bodyLarge" style={styles.status}>
                            Calling...
                        </Text>
                        <Text variant="headlineSmall" style={styles.timer}>
                            {formatDuration(duration)}
                        </Text>
                    </View>

                    <View style={styles.controlsContainer}>
                        <Text style={styles.systemCallNote}>
                            Call in progress on system dialer
                        </Text>

                        <TouchableOpacity
                            onPress={handleEndCall}
                            style={styles.endCallButton}
                            activeOpacity={0.8}
                        >
                            <MaterialCommunityIcons name="phone-hangup" size={36} color="#FFF" />
                        </TouchableOpacity>
                        <Text style={styles.controlLabel}>Close Screen</Text>
                    </View>
                </View>
            </LinearGradient>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradient: {
        flex: 1,
    },
    content: {
        flex: 1,
        justifyContent: 'space-between',
        paddingVertical: 60,
        paddingHorizontal: 20,
    },
    infoContainer: {
        alignItems: 'center',
        marginTop: 40,
    },
    name: {
        color: '#FFF',
        fontWeight: '700',
        marginBottom: 8,
        textAlign: 'center',
    },
    number: {
        color: 'rgba(255,255,255,0.7)',
        marginBottom: 24,
    },
    status: {
        color: 'rgba(255,255,255,0.5)',
        marginBottom: 8,
    },
    timer: {
        color: '#FFF',
        fontWeight: '300',
    },
    controlsContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    controlLabel: {
        color: '#FFF',
        marginTop: 8,
        fontSize: 12,
    },
    systemCallNote: {
        color: 'rgba(255,255,255,0.6)',
        marginBottom: 30,
        fontSize: 14,
        textAlign: 'center',
    },
    endCallButton: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#FF3D00',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#FF3D00',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
    },
});
